const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'kung',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,      // DATETIME -> 'YYYY-MM-DD HH:MM:SS' (local time, no timezone shifts)
  decimalNumbers: true,   // DECIMAL -> number
  charset: 'utf8mb4',
});

async function query(sql, params) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = { pool, query };
