import bcrypt from "bcryptjs";
import User from "../models/User.js";

const authTransfer = async (req, res, next) => {
  try {
    const { pin } = req.body;

    // 1. FIRST CHECK USER
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized - missing user" });
    }

    const userId = req.user.id;

    // 2. Validate PIN
    if (!pin || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({ message: "Valid 4-digit PIN required" });
    }

    // 3. Get user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.pinSet) {
      return res.status(400).json({ message: "Transaction PIN not set" });
    }

    // 4. LOCK CHECK
    if (user.pinLockUntil && user.pinLockUntil > new Date()) {
      const remaining = Math.ceil((user.pinLockUntil - new Date()) / 1000);

      return res.status(423).json({
        message: `PIN locked. Try again in ${remaining} seconds`,
      });
    }

    // 5. VERIFY PIN
    const isMatch = await bcrypt.compare(pin, user.transactionPin);

    if (!isMatch) {
      user.pinAttempts = (user.pinAttempts || 0) + 1;

      if (user.pinAttempts >= 3) {
        user.pinLockUntil = new Date(Date.now() + 5 * 60 * 1000);
        user.pinAttempts = 0;
      }

      await user.save();

      return res.status(400).json({
        message: "Invalid Transaction PIN",
      });
    }

    // 6. RESET
    user.pinAttempts = 0;
    user.pinLockUntil = null;
    await user.save();

    // 7. attach user
    req.authUser = user;

    console.log("USER FROM AUTH:", req.user);

    next();

  } catch (error) {
    console.error("Auth Transfer Error:", error);
    return res.status(500).json({ message: "Transfer authentication failed" });
  }
};



export default authTransfer;