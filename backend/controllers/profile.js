import User from "../models/User.js";
import Wallet from "../models/Wallet.js";

const profile = async (req, res) => {
  try {
    // ✅ FIXED USER ID
    const userId = req.user.id;

    const user = await User.findById(userId)
      .select("name email phone avatar kycLevel role isVerified createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const wallet = await Wallet.findOne({ userId })
      .select("accountNumber accountTier")
      .lean();

    const avatarUrl = user.avatar
      ? `${req.protocol}://${req.get("host")}${user.avatar}`
      : null;

    return res.json({
      fullName: user.name,
      email: user.email,
      phone: user.phone,
      avatar: avatarUrl,
      accountTier: wallet?.accountTier || "Basic",
      accountNumber: wallet?.accountNumber || null,
      kycLevel: user.kycLevel,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
    });

  } catch (error) {
    console.error("Profile fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export default profile;