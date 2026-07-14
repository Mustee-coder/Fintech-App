import mongoose from "mongoose";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { v4 as uuidv4 } from "uuid";

const withdraw = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { amount } = req.body;

    // STANDARDIZED USER ID
    const userId = req.user.id;

    const amountNumber = Number(amount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid amount" });
    }

    const wallet = await Wallet.findOne({ userId }).session(session);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Wallet not found" });
    }

    if (wallet.balance < amountNumber) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Insufficient funds" });
    }

    const reference = uuidv4();

    // Deduct balance
    wallet.balance -= amountNumber;
    await wallet.save({ session });

    // Create transaction record
    await Transaction.create(
      [
        {
          senderId: userId,
          amount: amountNumber,
          type: "withdraw",
          status: "success",
          reference,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      message: `Withdrawal of ${amountNumber} successful`,
      reference,
      balance: wallet.balance,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);
    return res.status(500).json({ message: "Withdrawal failed" });
  }
};

export default withdraw;