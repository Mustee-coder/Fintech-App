import Wallet from "../models/Wallet.js";
import User from "../models/User.js";

const verifyAccount = async (req, res) => {
  try {
    const { toAccountNumber } = req.body;

    if (!toAccountNumber) {
      return res.status(400).json({ message: "Account number required" });
    }

    // Clean input
    const accountNumber = toAccountNumber.trim();

    // Find wallet
    const wallet = await Wallet.findOne({ accountNumber });

    if (!wallet) {
      return res.status(404).json({ message: "Account not found" });
    }

    // Find user using wallet.userId
    const user = await User.findById(wallet.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      accountName: user.name,
      accountNumber: wallet.accountNumber,
    });

  } catch (error) {
    console.error("Verify Error:", error);
    return res.status(500).json({ message: "Verification failed" });
  }
};

export default verifyAccount;