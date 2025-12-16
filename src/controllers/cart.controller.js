const db = require('../config/db');

exports.addToCart = async (req, res) => {
  const { isbn, quantity } = req.body;
  const customerEmail = req.user.id; // From token

  if (!isbn || !quantity) {
    return res.status(400).json({ message: 'ISBN and Quantity required' });
  }

  try {
    // Check if item exists in cart
    const [existing] = await db.query(
      'SELECT * FROM Cart_Item WHERE Customer_Email = ? AND ISBN = ?',
      [customerEmail, isbn]
    );

    if (existing.length > 0) {
      // Update quantity
      await db.query(
        'UPDATE Cart_Item SET Item_Book_Quantity = Item_Book_Quantity + ? WHERE Customer_Email = ? AND ISBN = ?',
        [quantity, customerEmail, isbn]
      );
    } else {
      // Insert new
      await db.query(
        'INSERT INTO Cart_Item (Customer_Email, ISBN, Item_Book_Quantity) VALUES (?, ?, ?)',
        [customerEmail, isbn, quantity]
      );
    }
    res.json({ message: 'Item added to cart' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding to cart', error: error.message });
  }
};

exports.getCart = async (req, res) => {
  const customerEmail = req.user.id;
  try {
    const [rows] = await db.query(
      `SELECT c.ISBN, b.Book_Title, b.Selling_price, c.Item_Book_Quantity, 
              (c.Item_Book_Quantity * b.Selling_price) AS Line_Total
       FROM Cart_Item c
       JOIN Book b ON c.ISBN = b.ISBN
       WHERE c.Customer_Email = ?`,
      [customerEmail]
    );

    // Calculate total
    const total = rows.reduce((acc, item) => acc + parseFloat(item.Line_Total), 0);

    res.json({ items: rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching cart' });
  }
};

exports.removeFromCart = async (req, res) => {
  const { isbn } = req.params;
  const customerEmail = req.user.id;

  try {
    await db.query(
      'DELETE FROM Cart_Item WHERE Customer_Email = ? AND ISBN = ?',
      [customerEmail, isbn]
    );
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error removing item' });
  }
};
