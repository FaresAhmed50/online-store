require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true
};

async function runFix() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL.');

    // Select Database
    await connection.query(`USE ${process.env.DB_NAME}`);
    console.log(`Switched to database ${process.env.DB_NAME}.`);

    const sqlFile = path.join(__dirname, '../../database/fix_checkout.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');

    // Simple delimiter parser logic tailored for this file
    // The previous setup_db.js had a parser, we can reuse or simplify.
    // This file uses DELIMITER $$, returns to DELIMITER ;
    
    const statements = sql.split('DELIMITER');
    
    for (const block of statements) {
        const trimmed = block.trim();
        if (!trimmed) continue;
        
        // Remove '$$' or ';' at start if present
        let content = trimmed;
        let delimiter = ';';
        
        if (content.startsWith('$$')) {
            delimiter = '$$';
            content = content.substring(2).trim();
        } else if (content.startsWith(';')) {
            delimiter = ';';
            content = content.substring(1).trim();
        }

        if (!content) continue;

        const queries = content.split(delimiter);
        for (const query of queries) {
            const q = query.trim();
            if (q) {
                // console.log('Executing:', q.substring(0, 50) + '...');
                await connection.query(q);
            }
        }
    }

    console.log('Patch applied successfully.');

  } catch (err) {
    console.error('Error applying patch:', err);
  } finally {
    if (connection) await connection.end();
  }
}

runFix();
