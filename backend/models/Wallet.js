import mongoose from "mongoose";

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    accountNumber: {
      type: String,
      required: true,
      unique: true,
    },

    accountName: {
      type: String,
      required: true,
      trim: true,
    },

    balance: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "NGN",
    },

    type: {
      type: String,
      enum: ["current", "savings"],
      default: "current",
    },

    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },

    isFrozen: {
      type: Boolean,
      default: false,
    },

    tier: {
      type: String,
      enum: ["basic", "verified", "premium"],
      default: "basic",
    },

    dailyLimit: {
      type: Number,
      default: 2000000,
    },

    pin: {
      type: String,
    },

    lastTransactionAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Wallet", walletSchema);