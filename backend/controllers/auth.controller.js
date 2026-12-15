import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { Firebase_token } = req.body;

    if (!Firebase_token) {
      return res.status(400).json({
        message: "Firebase token not found",
      });
    }

    let isNewUser = false;

    // 1. Verify Firebase token
    const decoded = await getAuth(app).verifyIdToken(Firebase_token);

    // 2. Find existing user
    let user = await User.findOne({
      firebaseUID: decoded.uid,
    });

    // 3. Create new user if not exists
    if (!user) {
      user = await User.create({
        firebaseUID: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        profileImage: decoded.picture,
      });

      isNewUser = true;
    }

    // 4. Generate JWT for both new and existing users
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // 5. Store JWT in HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(isNewUser ? 201 : 200).json({ user });
  } catch (error) {
    console.error("Login controller error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const CurrentUser = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.error("Current user error");
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
