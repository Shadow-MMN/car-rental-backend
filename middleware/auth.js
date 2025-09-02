import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token = req.headers.authorization;

  if (!token) {
    return res
      .status(401)
      .send({
        success: false,
        message: "Unauthorized access. Please log in to continue.",
      });
  }

  try {
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "User not found" });
    }

    next();
  } catch (error) {
    console.error(error.message);
    res.status(401).send({
      success: false,
      message: "Unauthorized access. Please log in to continue.",
      error: error.message,
    });
  }
};
