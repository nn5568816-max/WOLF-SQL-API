
const mysql = require("mysql2/promise");
const crypto = require("crypto");

let pool;

function getPool() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 2,
    queueLimit: 0,
    charset: "utf8mb4",
    ssl: process.env.DB_SSL === "true"
      ? { rejectUnauthorized: true }
      : undefined
  });

  return pool;
}

function send(res, status, data) {
  return res.status(status).json(data);
}

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return send(res, 405, {
      success: false,
      error: "Method not allowed"
    });
  }

  // API KEY Authentication
  const provided = req.headers["x-api-key"];
  const expected = process.env.API_SECRET_KEY;

  if (!provided || !expected) {
    return send(res, 401, {
      success: false,
      error: "Unauthorized"
    });
  }

  const a = Buffer.from(String(provided));
  const b = Buffer.from(expected);

  if (a.length !== b.length ||
      !crypto.timingSafeEqual(a, b)) {
    return send(res, 401, {
      success: false,
      error: "Invalid API key"
    });
  }

  // Mobile validation
  const mobile = String(req.query.mobile || "").trim();

  if (!/^\+?[0-9]{7,20}$/.test(mobile)) {
    return send(res, 400, {
      success: false,
      error: "Invalid mobile number"
    });
  }

  try {

    const db = getPool();

    const [rows] = await db.execute(
      `SELECT mobile, name, address, pincode, city
       FROM users
       WHERE mobile = ?
       LIMIT 1`,
      [mobile]
    );

    if (!rows.length) {
      return send(res, 404, {
        success: false,
        error: "User not found"
      });
    }

    return send(res, 200, {
      success: true,
      data: rows[0]
    });

  } catch (error) {

    console.error("Database error:", error.message);

    return send(res, 500, {
      success: false,
      error: "Internal server error"
    });
  }
};
