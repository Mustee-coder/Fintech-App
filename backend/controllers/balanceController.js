// controllers/getBalance.js
import Wallet from "../models/Wallet.js";

const getBalance = async (req, res) => {
  try {
    console.log("Logged-in user:", req.user);

    // ✅ FIXED HERE
    const wallet = await Wallet.findOne({ userId: req.user.id }).lean();

    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    const balance = wallet.balance || 0;

    return res.status(200).json({
      balance: Number(balance.toFixed(2)),
    });

  } catch (error) {
    console.error("Error fetching balance:", error);
    return res.status(500).json({ message: "Failed to fetch balance" });
  }
};

export default getBalance;















/* const wallet = await Wallet.findOne({ userId: req.user.userId }).lean();
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    const { accountNumber, accountName, balance } = wallet;

    // Optional: Fetch last transaction
    const lastTransaction = await Transaction.find({ 
      $or: [
        { senderId: req.user.userId },
        { receiverId: req.user.userId }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(1)
      .lean();

    res.json({
  balance: Number(balance.toFixed(2)),
  accountNumber,
  accountName,
  lastTransaction: lastTransaction[0] || null,
});

// a getBalance.js
console.log("Logged-in user:", req.user);
      
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ message: "Failed to fetch balance" });
    
  } */
