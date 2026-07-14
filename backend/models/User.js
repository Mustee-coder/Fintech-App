import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
    },
    

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "Invalid email address"],
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    accountStatus: {
      type: String,
      enum: ["active", "suspended", "blocked"],
      default: "active",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    loginAttempts: {
      type: Number,
      default: 0,
    },

    lockUntil: {
      type: Date,
    },

    refreshTokens: [
      {
        token: String,
        createdAt: Date,
      },
    ],

    transactionPin: {
  type: String,
  default: null,
},

    pinAttempts: {
      type: Number,
      default: 0,
    },

    pinLockUntil: {
      type: Date,
    },

    pinSet: {
      type: Boolean,
      default: false,
    },

    kycLevel: {
      type: Number,
      default: 1,
    },
    dailyTransferLimit: {
  type: Number,
  default: 300000, 
},

dailyTransferredAmount: {
  type: Number,
  default: 0,
},

lastTransferDate: {
  type: Date,
  default: null,
},

    lastLoginAt: Date,

    avatar: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
