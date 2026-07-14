import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    senderWalletId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },

    receiverWalletId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },

    amount: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      enum: ["deposit", "withdraw", "transfer"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed", "reversed"],
      default: "pending",
    },

    reference: {
      type: String,
      required: true,
      unique: true,
    },

    narration: {
      type: String,
    },

    idempotencyKey: {
  type: String,
  unique: true,
  sparse: true
},

    ipAddress: {
      type: String,
    },

    device: {
      type: String,
    },

    senderBalanceBefore: Number,
    senderBalanceAfter: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
