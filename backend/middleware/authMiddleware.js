import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const [scheme, token] = header.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({ message: "Authentication token is required" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select("_id name email");

        if (!user) {
            return res.status(401).json({ message: "User account was not found" });
        }

        req.user = user;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

export default authMiddleware;
