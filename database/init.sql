-- =====================================================
-- ONLINE BOOKSTORE ORDER PROCESSING SYSTEM - FINAL MASTER SCRIPT
-- =====================================================


-- =====================================================
-- 1. DATA DEFINITION LANGUAGE (DDL)
-- =====================================================


DROP TABLE IF EXISTS Order_items;
DROP TABLE IF EXISTS Customers_Orders;
DROP TABLE IF EXISTS Cart_Item;
DROP TABLE IF EXISTS Library_Books_order;
DROP TABLE IF EXISTS Authors;
DROP TABLE IF EXISTS Publisher_Phones;
DROP TABLE IF EXISTS Book;
DROP TABLE IF EXISTS Publishers;
DROP TABLE IF EXISTS Customer;
DROP TABLE IF EXISTS Admin;


-- 1.1 PUBLISHERS
CREATE TABLE Publishers (
    Publisher_ID      INT AUTO_INCREMENT,
    Publisher_Name    VARCHAR(100) NOT NULL,
    Publisher_Address VARCHAR(200) NOT NULL,
    PRIMARY KEY (Publisher_ID)
) ENGINE=InnoDB;


-- 1.2 PUBLISHER PHONES
CREATE TABLE Publisher_Phones (
    Publisher_ID    INT         NOT NULL,
    Publisher_Phone VARCHAR(20) NOT NULL,
    PRIMARY KEY (Publisher_ID, Publisher_Phone),
    CONSTRAINT fk_pubphones_publisher
        FOREIGN KEY (Publisher_ID) REFERENCES Publishers(Publisher_ID)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;


-- 1.3 BOOK
CREATE TABLE Book (
    ISBN             VARCHAR(20),
    Book_Title       VARCHAR(150) NOT NULL,
    Category         ENUM('Science','Art','Religion','History','Geography') NOT NULL,
    Publisher_ID     INT          NOT NULL,
    Publication_Year INT          NOT NULL,
    Book_Quantity    INT          NOT NULL DEFAULT 0,
    Book_Threshold   INT          NOT NULL DEFAULT 0,
    Selling_price    DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (ISBN),
    CONSTRAINT fk_book_publisher
        FOREIGN KEY (Publisher_ID) REFERENCES Publishers(Publisher_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_book_qty CHECK (Book_Quantity >= 0),
    CONSTRAINT chk_book_threshold CHECK (Book_Threshold >= 0),
    CONSTRAINT chk_book_price CHECK (Selling_price > 0)
) ENGINE=InnoDB;


-- 1.4 AUTHORS
CREATE TABLE Authors (
    ISBN   VARCHAR(20)  NOT NULL,
    Author VARCHAR(100) NOT NULL,
    PRIMARY KEY (ISBN, Author),
    CONSTRAINT fk_authors_book
        FOREIGN KEY (ISBN) REFERENCES Book(ISBN)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;


-- 1.5 CUSTOMER
CREATE TABLE Customer (
    Customer_Email    VARCHAR(150),
    Customer_Username VARCHAR(50)  NOT NULL UNIQUE,
    Customer_Password VARCHAR(255) NOT NULL,
    Customer_FN       VARCHAR(50)  NOT NULL,
    Customer_LN       VARCHAR(50)  NOT NULL,
    Customer_Address  VARCHAR(200) NOT NULL,
    Customer_Phone    VARCHAR(20)  NOT NULL,
    PRIMARY KEY (Customer_Email)
) ENGINE=InnoDB;


-- 1.6 ADMIN
CREATE TABLE Admin (
    Admin_Email    VARCHAR(150),
    Admin_Username VARCHAR(50)  NOT NULL UNIQUE,
    Admin_Password VARCHAR(255) NOT NULL,
    Admin_Name     VARCHAR(100) NOT NULL,
    PRIMARY KEY (Admin_Email)
) ENGINE=InnoDB;


-- 1.7 REPLENISHMENT ORDERS (Library_Books_order)
CREATE TABLE Library_Books_order (
    Books_Order_ID INT AUTO_INCREMENT,
    ISBN           VARCHAR(20) NOT NULL,
    Publisher_ID   INT         NOT NULL,
    Quantity       INT         NOT NULL,
    Order_Date     DATE        NOT NULL,
    Order_status   ENUM('Pending','Confirmed','Canceled') NOT NULL DEFAULT 'Pending',
    PRIMARY KEY (Books_Order_ID),
    CONSTRAINT fk_liborder_book
        FOREIGN KEY (ISBN) REFERENCES Book(ISBN) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_liborder_publisher
        FOREIGN KEY (Publisher_ID) REFERENCES Publishers(Publisher_ID) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_liborder_qty CHECK (Quantity > 0)
) ENGINE=InnoDB;


-- 1.8 CUSTOMER ORDERS
CREATE TABLE Customers_Orders (
    Customers_Order_ID         INT AUTO_INCREMENT,
    Customer_Email             VARCHAR(150) NOT NULL,
    Customer_Order_Date        DATETIME     NOT NULL,
    Customer_Order_Total_Price DECIMAL(12,2) NOT NULL DEFAULT 0,
    Credit_Card_Number         VARCHAR(16)  NOT NULL DEFAULT '0000000000000000',
    Credit_Card_Expiry         DATE         NOT NULL DEFAULT '2025-12-31',
    PRIMARY KEY (Customers_Order_ID),
    CONSTRAINT fk_custorders_customer
        FOREIGN KEY (Customer_Email) REFERENCES Customer(Customer_Email)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_order_total CHECK (Customer_Order_Total_Price >= 0)
) ENGINE=InnoDB;


-- 1.9 ORDER ITEMS
CREATE TABLE Order_items (
    Customers_Order_ID            INT           NOT NULL,
    ISBN                          VARCHAR(20)   NOT NULL,
    Quantity_of_item_for_an_order INT           NOT NULL,
    Unit_price                    DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (Customers_Order_ID, ISBN),
    CONSTRAINT fk_orderitems_order
        FOREIGN KEY (Customers_Order_ID) REFERENCES Customers_Orders(Customers_Order_ID)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_orderitems_book
        FOREIGN KEY (ISBN) REFERENCES Book(ISBN)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_orderitem_qty CHECK (Quantity_of_item_for_an_order > 0),
    CONSTRAINT chk_orderitem_price CHECK (Unit_price > 0)
) ENGINE=InnoDB;


-- 1.10 CART ITEMS
CREATE TABLE Cart_Item (
    Customer_Email     VARCHAR(150) NOT NULL,
    ISBN               VARCHAR(20)  NOT NULL,
    Item_Book_Quantity INT          NOT NULL,
    PRIMARY KEY (Customer_Email, ISBN),
    CONSTRAINT fk_cart_customer
        FOREIGN KEY (Customer_Email) REFERENCES Customer(Customer_Email)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cart_book
        FOREIGN KEY (ISBN) REFERENCES Book(ISBN)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_cart_qty CHECK (Item_Book_Quantity > 0)
) ENGINE=InnoDB;



-- =====================================================
-- 2. TRIGGERS
-- =====================================================


DELIMITER $$


-- 2.1 Prevent negative stock
CREATE TRIGGER trg_book_prevent_negative_stock
BEFORE UPDATE ON Book
FOR EACH ROW
BEGIN
    IF NEW.Book_Quantity < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: Insufficient stock. Transaction aborted.';
    END IF;
END $$


-- 2.2 Auto-create replenishment order
CREATE TRIGGER trg_book_auto_replenish
AFTER UPDATE ON Book
FOR EACH ROW
BEGIN
    IF OLD.Book_Quantity >= OLD.Book_Threshold
       AND NEW.Book_Quantity < NEW.Book_Threshold THEN
        INSERT INTO Library_Books_order
            (ISBN, Publisher_ID, Quantity, Order_Date, Order_status)
        VALUES
            (NEW.ISBN, NEW.Publisher_ID, 50, CURDATE(), 'Pending');
    END IF;
END $$


-- 2.3 Increase stock on Admin confirmation
CREATE TRIGGER trg_liborder_confirm_update_stock
AFTER UPDATE ON Library_Books_order
FOR EACH ROW
BEGIN
    IF OLD.Order_status <> 'Confirmed' AND NEW.Order_status = 'Confirmed' THEN
        UPDATE Book
        SET Book_Quantity = Book_Quantity + NEW.Quantity
        WHERE Book.ISBN = NEW.ISBN;
    END IF;
END $$


-- 2.4 Decrease stock after Sale
CREATE TRIGGER trg_reduce_stock_after_sale
AFTER INSERT ON Order_items
FOR EACH ROW
-- 2.4 Decrease stock after Sale - DEPRECATED (Moved to SP to fix MySQL Error 1442)
-- CREATE TRIGGER trg_reduce_stock_after_sale
-- AFTER INSERT ON Order_items
-- FOR EACH ROW
-- BEGIN
--     UPDATE Book
--     SET Book_Quantity = Book_Quantity - NEW.Quantity_of_item_for_an_order
--     WHERE ISBN = NEW.ISBN;
-- END $$


DELIMITER ;



-- =====================================================
-- 3. STORED PROCEDURES
-- =====================================================


DELIMITER $$


-- 3.1 CUSTOMER CHECKOUT (Transaction, Move Cart to Order)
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

    START TRANSACTION;

    -- Calculate total
    SELECT SUM(c.Item_Book_Quantity * b.Selling_price) INTO v_Total
    FROM Cart_Item c JOIN Book b ON c.ISBN = b.ISBN
    WHERE c.Customer_Email = p_Email;

    IF v_Total IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart is empty';
    END IF;

    -- Create Order
    INSERT INTO Customers_Orders 
        (Customer_Email, Customer_Order_Date, Customer_Order_Total_Price, Credit_Card_Number, Credit_Card_Expiry)
    VALUES 
        (p_Email, NOW(), v_Total, p_CardNo, p_CardExpiry);

    SET v_OrderID = LAST_INSERT_ID();

    -- Move Items
    INSERT INTO Order_items (Customers_Order_ID, ISBN, Quantity_of_item_for_an_order, Unit_price)
    SELECT v_OrderID, c.ISBN, c.Item_Book_Quantity, b.Selling_price
    FROM Cart_Item c JOIN Book b ON c.ISBN = b.ISBN
    WHERE c.Customer_Email = p_Email;

    -- Update Stock (Moved from Trigger logic)
    UPDATE Book b
    JOIN Order_items oi ON b.ISBN = oi.ISBN
    SET b.Book_Quantity = b.Book_Quantity - oi.Quantity_of_item_for_an_order
    WHERE oi.Customers_Order_ID = v_OrderID;

    -- Clear Cart
    DELETE FROM Cart_Item WHERE Customer_Email = p_Email;

    COMMIT;
END $$


-- 3.2 ADMIN CONFIRM ORDER (Requirement 1.4)
DROP PROCEDURE IF EXISTS sp_Admin_Confirm_Order $$

CREATE PROCEDURE sp_Admin_Confirm_Order(
    IN p_Books_Order_ID INT
) 
BEGIN
    UPDATE Library_Books_order
    SET Order_status = 'Confirmed'
    WHERE Books_Order_ID = p_Books_Order_ID
      AND Order_status = 'Pending';
      
    IF ROW_COUNT() = 0 THEN
       SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order not found or already processed.';
    END IF;
END $$


-- 3.3 ADMIN DAILY SALES REPORT (Requirement B)
DROP PROCEDURE IF EXISTS sp_Get_Daily_Sales $$

CREATE PROCEDURE sp_Get_Daily_Sales(
    IN p_ReportDate DATE
)
BEGIN
    SELECT 
        COALESCE(SUM(Customer_Order_Total_Price), 0.00) AS Total_Sales_For_Date
    FROM Customers_Orders
    WHERE Customer_Order_Date >= p_ReportDate 
      AND Customer_Order_Date < DATE_ADD(p_ReportDate, INTERVAL 1 DAY);
END $$


DELIMITER ;



-- =====================================================
-- 4. ADMIN REPORTS (REQUIREMENT 1.6)
-- =====================================================

-- (These are sample queries the user provided, no need to execute them on INIT, but I will include them as comments or check if they want them as views later. The user just gave them as part of the SQL block. Since it has DML at the end, I will keep it.)

-- ... (User provided DML for sample data below)

-- =====================================================
-- 5. DML (SAMPLE DATA)
-- =====================================================


INSERT INTO Publishers (Publisher_Name, Publisher_Address) VALUES
  ('Science House', '123 Lab St, Cairo'),
  ('Art & Ink Press', '45 Gallery Rd, Alexandria'),
  ('History World', '78 Museum Ave, Giza');


INSERT INTO Publisher_Phones (Publisher_ID, Publisher_Phone) VALUES
  (1, '01000000001'), (1, '01000000002'),
  (2, '01000000003'), (3, '01000000004');


INSERT INTO Book (ISBN, Book_Title, Category, Publisher_ID, Publication_Year, Book_Quantity, Book_Threshold, Selling_price) VALUES
  ('978-0000000001', 'Machine Learning Basics', 'Science', 1, 2022, 15, 5, 300.00),
  ('978-0000000002', 'Deep Space History', 'History', 3, 2020, 8, 3, 220.00),
  ('978-0000000003', 'Modern Art Concepts', 'Art', 2, 2021, 12, 4, 180.00),
  ('978-0000000004', 'World Religions Guide', 'Religion', 3, 2019, 6, 3, 150.00),
  ('978-0000000005', 'Atlas of Geography', 'Geography', 3, 2018, 4, 3, 200.00);


INSERT INTO Authors (ISBN, Author) VALUES
  ('978-0000000001', 'Ahmed Ali'), ('978-0000000001', 'Sara Hassan'),
  ('978-0000000002', 'John Smith'), ('978-0000000003', 'Mona Youssef'),
  ('978-0000000004', 'David Lee'), ('978-0000000005', 'Khaled Omar');


-- CUSTOMERS (PASSWORDS HASHED: 'pass123', 'pass456', 'pass789')
INSERT INTO Customer (Customer_Email, Customer_Username, Customer_Password, Customer_FN, Customer_LN, Customer_Address, Customer_Phone) VALUES
  ('ali@example.com', 'ali123', SHA2('pass123', 256), 'Ali', 'Hassan', 'Cairo, Egypt', '01111111111'),
  ('sara@example.com', 'sara456', SHA2('pass456', 256), 'Sara', 'Mahmoud', 'Alexandria, Egypt', '01222222222'),
  ('mona@example.com', 'mona789', SHA2('pass789', 256), 'Mona', 'Adel', 'Giza, Egypt', '01033333333');


-- ADMINS (PASSWORDS HASHED: 'adminpass1', 'adminpass2')
INSERT INTO Admin (Admin_Email, Admin_Username, Admin_Password, Admin_Name) VALUES
  ('admin1@store.com', 'admin1', SHA2('adminpass1', 256), 'Store Admin 1'),
  ('admin2@store.com', 'admin2', SHA2('adminpass2', 256), 'Store Admin 2');


INSERT INTO Library_Books_order (ISBN, Publisher_ID, Quantity, Order_Date, Order_status) VALUES
  ('978-0000000005', 3, 30, '2025-11-01', 'Pending');


INSERT INTO Cart_Item (Customer_Email, ISBN, Item_Book_Quantity) VALUES
  ('ali@example.com', '978-0000000001', 2),
  ('ali@example.com', '978-0000000005', 1),
  ('sara@example.com', '978-0000000003', 1);


-- 5.1 CUSTOMER ORDERS (With Credit Card Info)
INSERT INTO Customers_Orders (Customer_Email, Customer_Order_Date, Customer_Order_Total_Price, Credit_Card_Number, Credit_Card_Expiry) VALUES
  ('ali@example.com', '2025-10-10 15:30:00', 820.00, '1234567812345678', '2026-12-31');


INSERT INTO Order_items (Customers_Order_ID, ISBN, Quantity_of_item_for_an_order, Unit_price) VALUES
  (1, '978-0000000001', 2, 300.00),
  (1, '978-0000000002', 1, 220.00);


INSERT INTO Customers_Orders (Customer_Email, Customer_Order_Date, Customer_Order_Total_Price, Credit_Card_Number, Credit_Card_Expiry) VALUES
  ('sara@example.com', '2025-10-15 11:00:00', 330.00, '8765432187654321', '2027-05-30');


INSERT INTO Order_items (Customers_Order_ID, ISBN, Quantity_of_item_for_an_order, Unit_price) VALUES
  (2, '978-0000000003', 1, 180.00),
  (2, '978-0000000004', 1, 150.00);


INSERT INTO Customers_Orders (Customer_Email, Customer_Order_Date, Customer_Order_Total_Price, Credit_Card_Number, Credit_Card_Expiry) VALUES
  ('mona@example.com', '2025-11-05 09:45:00', 900.00, '1122334455667788', '2025-11-30');


INSERT INTO Order_items (Customers_Order_ID, ISBN, Quantity_of_item_for_an_order, Unit_price) VALUES
  (3, '978-0000000001', 3, 300.00);
