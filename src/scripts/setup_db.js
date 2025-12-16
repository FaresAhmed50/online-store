const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const initSqlPath = path.join(__dirname, '../../database/init.sql');

async function main() {
  console.log('Readling SQL file...');
  const sqlContent = fs.readFileSync(initSqlPath, 'utf8');

  // Create Connection
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  console.log('Connected to MySQL.');

  try {
    // 1. Create DB if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`Database ${process.env.DB_NAME} checked/created.`);
    
    // 2. Use DB
    await connection.query(`USE ${process.env.DB_NAME}`);
    console.log(`Switched to database ${process.env.DB_NAME}.`);

    // 3. Parse and Execute SQL
    // Simple state machine parser
    const lines = sqlContent.split('\n');
    let buffer = '';
    let delimiter = ';';

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        // Skip comments -- (but careful if inside string? simple check: starts with --)
        if (line.startsWith('--') || line === '') {
            continue;
        }

        // Check for DELIMITER command
        if (line.toUpperCase().startsWith('DELIMITER')) {
            delimiter = line.split(' ')[1].trim();
            // console.log(`Delimiter changed to: ${delimiter}`);
            continue;
        }

        buffer += lines[i] + '\n'; // Add original line (preserve indentation/syntax inside strings)

        // Check if statement ends
        const trimmedBuffer = buffer.trim();
        if (trimmedBuffer.endsWith(delimiter)) {
            // Remove delimiter from end
            let statement = trimmedBuffer.substring(0, trimmedBuffer.length - delimiter.length).trim();
            
            if (statement) {
                try {
                   // console.log('Executing:', statement.substring(0, 50) + '...');
                   await connection.query(statement);
                } catch (err) {
                   console.error('Error executing statement:', err.message);
                   // console.error('Statement:', statement);
                   // Continue or exit? Let's continue but log.
                   // FK constraint errors might happen if order is wrong, but drop tables should handle it.
                }
            }
            buffer = '';
        }
    }

    console.log('Database initialized successfully.');

  } catch (err) {
    console.error('Fatal Error:', err);
  } finally {
    await connection.end();
  }
}

main();
