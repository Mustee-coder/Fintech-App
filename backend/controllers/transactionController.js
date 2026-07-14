// controllers/getTransactions.js
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";

const getTransactions = async (req, res) => {
  try {
    
    const userId = req.user.id;

    // Get wallet of logged-in user
    const wallet = await Wallet.findOne({ userId }).lean();
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Find transactions related to this user
    const transactions = await Transaction.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.json({
      page,
      limit,
      total: transactions.length,
      transactions,
    });

  } catch (error) {
    console.error("Error fetching transactions:", error);
    return res.status(500).json({ message: "Failed to fetch transactions" });
  }
};

export default getTransactions;
