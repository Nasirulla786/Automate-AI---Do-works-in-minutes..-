import jwt from "jsonwebtoken";
import User from "../models/user.model.js";


const isAuthenticated = async (req, res, next) => {
  try {
    // 1. Get token from cookie
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne(decoded.userId);
    if (!user) {
      return res.status(400).json({ message: "user not authorize" });
    }
    // 3. Attach user ID to request
    req.userId = user;

    // 4. Move to next middleware/controller
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export default isAuthenticated;
