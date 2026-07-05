const jwt = require("jsonwebtoken");
const User = require("../models/user");

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            token = req.headers.authorization.split(" ")[1];

            console.log("TOKEN:", token);
            
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            req.user = await User.findById(decoded.id).select("-password");

            if (!req.user) {
                return res.status(401).json({
                    message: "User no longer exists, authorization denied",
                });
            }

            return next();

        } catch (error) {
            console.log(error);

            return res.status(401).json({
                message: "Not authorized",
            });
        }
    }

    return res.status(401).json({
        message: "No token, authorization denied",
    });
};

module.exports = { protect };