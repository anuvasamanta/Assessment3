const jwt = require('jsonwebtoken')
const Auth = (req, res, next) => {
    if (req.cookies && req.cookies.userToken) {
        jwt.verify(req.cookies.userToken, process.env.JWT_SECRET || "hellowelcometowebskittersacademy123456", (err, data) => {
            if (err) {
                return res.status(401).json({ message: "Invalid or expired token !" })
            }
            req.user = data;
            next()
        })
    } else {
        return res.status(401).json({ message: 'User token is required' });
    }
}

module.exports = Auth;