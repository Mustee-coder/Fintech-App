import bcrypt from "bcryptjs";
import User from "../models/User.js";

const setTransactionsPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const userId = req.user.id;

    if (!pin || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({ message: "PIN must be exactly 4 digits" });
    }

    // Check user first
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.pinSet) {
      return res.status(400).json({ message: "PIN already set" });
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    user.transactionPin = hashedPin;
    user.pinSet = true;
    user.pinAttempts = 0;
    user.pinLockUntil = null;

    await user.save();

    return res.status(200).json({
      message: "Transaction PIN set successfully",
    });

  } catch (error) {
    console.error("Set PIN error:", error);
    return res.status(500).json({ message: "Failed to set PIN" });
  }
};

export default setTransactionsPin;