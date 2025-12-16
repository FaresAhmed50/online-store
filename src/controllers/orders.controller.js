const db = require('../config/db');

// Customer: Checkout
exports.checkout = async (req, res) => {
  const { creditCardNumber, expiryDate } = req.body;
  const customerEmail = req.user.id;

  if (!creditCardNumber || !expiryDate) {
    return res.status(400).json({ message: 'Credit Card details required' });
  }

  try {
    // Call Stored Procedure
    await db.query(
      'CALL sp_Customer_Checkout(?, ?, ?)',
      [customerEmail, creditCardNumber, expiryDate]
    );

    res.json({ message: 'Checkout successful' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Checkout failed', error: error.message });
  }
};

// Customer: View Past Orders
exports.getCustomerOrders = async (req, res) => {
  const customerEmail = req.user.id;
  try {
    // Simplified query getting order headers + items? Or nested?
    // Let's get Order headers first, or join.
    // Requirement 5: "view all his past orders in detail (order no, date, ISBN, names, total...)"
    // One big join might duplicate order data. Grouping in JS is easier.
    
    const [rows] = await db.query(
      `SELECT co.Customers_Order_ID, co.Customer_Order_Date, co.Customer_Order_Total_Price,
              oi.ISBN, b.Book_Title, oi.Quantity_of_item_for_an_order, oi.Unit_price
       FROM Customers_Orders co
       JOIN Order_items oi ON co.Customers_Order_ID = oi.Customers_Order_ID
       JOIN Book b ON oi.ISBN = b.ISBN
       WHERE co.Customer_Email = ?
       ORDER BY co.Customer_Order_Date DESC`,
      [customerEmail]
    );

    // Group by Order ID
    const orders = {};
    rows.forEach(row => {
      if (!orders[row.Customers_Order_ID]) {
        orders[row.Customers_Order_ID] = {
          orderId: row.Customers_Order_ID,
          date: row.Customer_Order_Date,
          total: row.Customer_Order_Total_Price,
          items: []
        };
      }
      orders[row.Customers_Order_ID].items.push({
        isbn: row.ISBN,
        title: row.Book_Title,
        quantity: row.Quantity_of_item_for_an_order,
        price: row.Unit_price
      });
    });

    res.json(Object.values(orders));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
};

// Admin: Confirm Replenishment Order
exports.confirmReplenishment = async (req, res) => {
    const { orderId } = req.params;
    
    try {
        await db.query('CALL sp_Admin_Confirm_Order(?)', [orderId]);
        res.json({ message: 'Order confirmed and stock updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error confirming order', error: error.message });
    }
};

// Admin: View Replenishment Orders (Extra helper)
exports.getReplenishmentOrders = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Library_Books_order ORDER BY Order_Date DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching orders' });
    }
};
