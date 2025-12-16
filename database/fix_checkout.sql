DELIMITER $$

DROP PROCEDURE IF EXISTS sp_Customer_Checkout $$

CREATE PROCEDURE sp_Customer_Checkout(
    IN p_Email VARCHAR(150),
    IN p_CardNo VARCHAR(16),
    IN p_CardExpiry DATE
)
BEGIN
    DECLARE v_OrderID INT;
    DECLARE v_Total DECIMAL(10,2);
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION 
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    -- Create temp table to snapshot cart items (buffering)
    CREATE TEMPORARY TABLE IF NOT EXISTS Temp_Cart_Snapshot (
        ISBN VARCHAR(20),
        Qty INT,
        Price DECIMAL(10,2)
    );

    START TRANSACTION;

    -- Clear temp table for this transaction
    DELETE FROM Temp_Cart_Snapshot;
    
    -- Snapshot data (Read from Book here)
    INSERT INTO Temp_Cart_Snapshot (ISBN, Qty, Price)
    SELECT c.ISBN, c.Item_Book_Quantity, b.Selling_price
    FROM Cart_Item c JOIN Book b ON c.ISBN = b.ISBN
    WHERE c.Customer_Email = p_Email;
    
    -- Calculate total
    SELECT SUM(Qty * Price) INTO v_Total FROM Temp_Cart_Snapshot;

    IF v_Total IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart is empty';
    END IF;

    -- Create Order
    INSERT INTO Customers_Orders 
        (Customer_Email, Customer_Order_Date, Customer_Order_Total_Price, Credit_Card_Number, Credit_Card_Expiry)
    VALUES 
        (p_Email, NOW(), v_Total, p_CardNo, p_CardExpiry);

    SET v_OrderID = LAST_INSERT_ID();

    -- Insert Items from Snapshot
    -- This fires 'trg_reduce_stock_after_sale' which updates 'Book'.
    -- Since we read from Temp_Cart_Snapshot (not Book), the trigger is safe.
    INSERT INTO Order_items (Customers_Order_ID, ISBN, Quantity_of_item_for_an_order, Unit_price)
    SELECT v_OrderID, ISBN, Qty, Price FROM Temp_Cart_Snapshot;

    -- Clear Cart
    DELETE FROM Cart_Item WHERE Customer_Email = p_Email;

    COMMIT;
    
    -- Cleanup
    DROP TEMPORARY TABLE IF EXISTS Temp_Cart_Snapshot;
END $$

DELIMITER ;
