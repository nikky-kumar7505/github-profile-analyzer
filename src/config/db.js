const mysql = require("mysql2/promise");

const sslEnabled = String(process.env.DB_SSL || "").toLowerCase() === "true";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  // Aiven requires SSL. For an assignment this is acceptable.
  // For best security: use Aiven CA certificate with `ssl: { ca: fs.readFileSync(...) }`
  ssl: sslEnabled ? { rejectUnauthorized: false } : undefined,
});

module.exports = pool;