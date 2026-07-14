import jwt from "jsonwebtoken";
import User from "../models/User.js";

const refreshTokenController = async (req, res) => {
  try {
    const token = req.body.refreshToken;

    if (!token)
      return res.status(401).json({ message: "Refresh token required" });

    // verify token
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    // generate new access token
    const newAccessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.json({
      accessToken: newAccessToken,
    });

  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired refresh token",
    });
  }
};

export default refreshTokenController;