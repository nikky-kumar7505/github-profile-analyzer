require("dotenv").config();
const pool = require("../src/config/db");
const fs = require("fs");
const path = require("path");

(async () => {
  try {
    const schemaPath = path.join(__dirname, "..", "database-schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");

    await pool.query(schemaSql);
    console.log("✅ Database initialized (profiles table ready).");
    process.exit(0);
  } catch (err) {
    console.error("❌ DB init failed:", err.message);
    process.exit(1);
  }
})();