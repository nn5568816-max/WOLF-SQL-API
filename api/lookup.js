import mysql from "mysql2/promise";

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawMobile = String(req.query.mobile || "").trim();
  const mobile = rawMobile.replace(/\D/g, "");

  if (!mobile || mobile.length < 6) {
    return res.status(400).json({
      error: "Valid mobile query parameter is required",
      example: "/api/lookup?mobile=9603694251"
    });
  }

  try {
    const db = getPool();
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE mobile = ? LIMIT 20",
      [mobile]
    );

    return res.status(200).json({
      query: { mobile },
      count: rows.length,
      results: rows
    });
  } catch (err) {
    return res.status(500).json({
      error: "Database query failed",
      details: err.message
    });
  }
}
