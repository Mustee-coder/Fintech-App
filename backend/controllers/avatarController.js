import User from "../models/User.js";
import fs from "fs";

const avatarController = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    // ✅ FIXED HERE
    const user = await User.findById(req.user.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    // Delete old avatar if exists
    if (user.avatar) {
      const oldPath = `uploads/avatars/${user.avatar.split("/").pop()}`;
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    return res.status(200).json({
      message: "Avatar uploaded successfully",
      avatarUrl: user.avatar,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    return res.status(500).json({ message: "Upload failed" });
  }
};

export default avatarController;