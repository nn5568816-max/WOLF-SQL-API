export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).json({
    status: "ok",
    hub: "SQL Lookup API Hub",
    endpoints: {
      lookup: "/api/lookup?mobile=9603694251"
    }
  });
}
