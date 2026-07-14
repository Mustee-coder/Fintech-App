import mongoose from "mongoose";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { v4 as uuidv4 } from "uuid";

const internalTransfer = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  let reference;

  try {
    const { toAccountNumber, amount, narration } = req.body;
    
    const senderUser =  req.authUser;;
    

    const amountNumber = Number(amount);

    if (!toAccountNumber || !amountNumber) {
      throw new Error("Missing required fields");
    }

    if (amountNumber <= 0) {
      throw new Error("Invalid amount");
    }

    reference = `TRF-${uuidv4()}`;

    // Idempotency
    const idempotencyKey = req.headers["idempotency-key"];

    if (idempotencyKey) {
      const existing = await Transaction.findOne({ idempotencyKey });

      if (existing) {
        return res.status(200).json({
          message: "Duplicate request",
          transaction: existing,
        });
      }
    }

    // wallets
    const senderWallet = await Wallet.findOne({
      userId: senderUser._id,
    }).session(session);

    const receiverWallet = await Wallet.findOne({
      accountNumber: toAccountNumber.trim(),
    }).session(session);

    if (!senderWallet || !receiverWallet) {
      throw new Error("Wallet not found");
    }

    if (senderWallet._id.equals(receiverWallet._id)) {
      throw new Error("Cannot transfer to yourself");
    }

    // DAILY LIMIT (USE SAME LOGIC AS MIDDLEWARE)
    const today = new Date().toDateString();

    if (
      !senderUser.lastTransferDate ||
      senderUser.lastTransferDate.toDateString() !== today
    ) {
      senderUser.dailyTransferredAmount = 0;
      senderUser.lastTransferDate = new Date();
    }

    if (
      senderUser.dailyTransferredAmount + amountNumber >
      senderUser.dailyTransferLimit
    ) {
      throw new Error("Daily transfer limit exceeded");
    }

    // transaction create
    await Transaction.create(
      [
        {
          senderWalletId: senderWallet._id,
          receiverWalletId: receiverWallet._id,
          amount: amountNumber,
          type: "transfer",
          status: "pending",
          reference,
          narration,
          idempotencyKey,
          senderBalanceBefore: senderWallet.balance,
        },
      ],
      { session }
    );

    // debit
    const debit = await Wallet.updateOne(
      {
        _id: senderWallet._id,
        balance: { $gte: amountNumber },
      },
      { $inc: { balance: -amountNumber } },
      { session }
    );

    if (debit.modifiedCount === 0) {
      throw new Error("Insufficient funds");
    }

    // credit
    await Wallet.updateOne(
      { _id: receiverWallet._id },
      { $inc: { balance: amountNumber } },
      { session }
    );

    // UPDATE USER DAILY LIMIT
    senderUser.dailyTransferredAmount += amountNumber;
    senderUser.lastTransferDate = new Date();

    await senderUser.save({ session });

    // final balance
    const updatedSender = await Wallet.findById(senderWallet._id).session(session);

    await Transaction.updateOne(
      { reference },
      {
        status: "success",
        senderBalanceAfter: updatedSender.balance,
      },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.json({
      message: "Transfer successful",
      reference,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    if (reference) {
      await Transaction.updateOne({ reference }, { status: "failed" });
    }

    return res.status(400).json({
      message: error.message || "Transfer failed",
    });
  }
};

export default internalTransfer;