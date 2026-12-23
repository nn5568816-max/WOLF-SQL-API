CREATE TABLE IF NOT EXISTS users (
    mobile VARCHAR(20) PRIMARY KEY,
    name TEXT,
    address TEXT,
    pincode VARCHAR(20),
    city VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
