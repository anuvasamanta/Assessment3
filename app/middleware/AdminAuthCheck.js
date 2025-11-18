const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const AuthCheck = async (req, res, next) => {
  const token = req.cookies.adminToken;

  if (!token) {
    return res.status(401).json({ status: false, message: "Token is required for access this page" })
  }

  try {
    const secretKey = process.env.JWT_SECRET_ADMIN || "hellowelcomeAdmin123456";
    const decoded = jwt.verify(token, secretKey);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ status: false, message: "Invalid token" })
  }
}

module.exports = AuthCheck;
