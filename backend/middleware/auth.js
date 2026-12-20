import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please login first." });
  }

  let payload;
  try {
    const token = header.slice(7);
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired." });
  }

  try {
    const user = await User.findById(payload.id)
      .select("username email")
      .lean();
    if (!user) {
      return res.status(401).json({ message: "Your session is invalid or expired." });
    }

    const fallbackUsername = user.email?.split("@")[0] || "User";
    req.user = {
      id: user._id.toString(),
      username: user.username?.trim() || fallbackUsername,
    };
    return next();
  } catch (error) {
    return next(error);
  }
}
