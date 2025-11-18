const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const AuthCheck = async (req, res, next) => {
  const adminToken = req.cookies.adminToken;
  const userToken = req.cookies.userToken;

  if (!adminToken && !userToken) {
    return res.status(401).json({ status: false, message: "Token is required for access this page" })
  }

  try {
    let decoded;
    if (adminToken) {
      const secretKey = process.env.JWT_SECRET_ADMIN || "hellowelcomeAdmin123456";
      decoded = jwt.verify(adminToken, secretKey);
    } else if (userToken) {
      const secretKey = process.env.JWT_SECRECT || "hellowelcometowebskittersacademy123456";
      decoded = jwt.verify(userToken, secretKey);
    }

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ status: false, message: "Invalid token" })
  }
}

module.exports = AuthCheck;