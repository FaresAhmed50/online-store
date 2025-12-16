const db = require('../config/db');

exports.getSalesLastMonth = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT SUM(Customer_Order_Total_Price) AS Total_Sales_Last_Month
       FROM Customers_Orders
       WHERE Customer_Order_Date >= DATE_SUB(DATE_FORMAT(NOW(), '%Y-%m-01'), INTERVAL 1 MONTH)
         AND Customer_Order_Date < DATE_FORMAT(NOW(), '%Y-%m-01')`
    );
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching report' });
  }
};

exports.getDailySales = async (req, res) => {
  const { date } = req.query; // YYYY-MM-DD
  if (!date) {
    return res.status(400).json({ message: 'Date required (YYYY-MM-DD)' });
  }
  
  try {
    const [rows] = await db.query('CALL sp_Get_Daily_Sales(?)', [date]);
    // Stored procedure returns [[results], okPacket]
    res.json(rows[0][0]); 
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching report' });
  }
};

exports.getTopCustomers = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.Customer_Username, SUM(co.Customer_Order_Total_Price) as Total_Spent
       FROM Customers_Orders co
       JOIN Customer c ON co.Customer_Email = c.Customer_Email
       WHERE co.Customer_Order_Date >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
       GROUP BY c.Customer_Username
       ORDER BY Total_Spent DESC
       LIMIT 5`
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching report' });
  }
};

exports.getTopBooks = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.Book_Title, SUM(oi.Quantity_of_item_for_an_order) as Total_Copies_Sold
       FROM Order_items oi
       JOIN Customers_Orders co ON oi.Customers_Order_ID = co.Customers_Order_ID
       JOIN Book b ON oi.ISBN = b.ISBN
       WHERE co.Customer_Order_Date >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
       GROUP BY b.Book_Title
       ORDER BY Total_Copies_Sold DESC
       LIMIT 10`
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching report' });
  }
};

exports.getReplenishmentStats = async (req, res) => {
  const { isbn } = req.query; // Optional, or all?
  // Req 6e: "Total Number of Times a Specific Book Has Been Ordered"
  // "how many times the admin placed orders... for a particular book"
  
  if (!isbn) {
    // Return for all books if not specified, or error? Let's return all.
    try {
        const [rows] = await db.query(
            `SELECT ISBN, COUNT(*) as Times_Restocked
             FROM Library_Books_order
             GROUP BY ISBN`
        );
        return res.json(rows);
    } catch (e) { return res.status(500).json({message: 'Error'}); }
  }

  try {
    const [rows] = await db.query(
      `SELECT ISBN, COUNT(*) as Times_Restocked
       FROM Library_Books_order
       WHERE ISBN = ?
       GROUP BY ISBN`,
      [isbn]
    );
    res.json(rows[0] || { ISBN: isbn, Times_Restocked: 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching report' });
  }
};
