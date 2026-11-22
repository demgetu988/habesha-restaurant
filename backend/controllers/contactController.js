const db = require('../config/db'); // Adjust path to your MySQL connection

const submitContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Please provide name, email, and message.' });
    }

    const query = 'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)';
    db.query(query, [name, email, message], (err, result) => {
      if (err) {
        console.error('Database error saving contact message:', err);
        return res.status(500).json({ message: 'Database error. Could not send message.' });
      }

      res.status(201).json({ 
        success: true, 
        message: 'Message sent and stored successfully!',
        contactId: result.insertId 
      });
    });
  } catch (error) {
    console.error('Server error in contact controller:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

module.exports = { submitContactMessage };