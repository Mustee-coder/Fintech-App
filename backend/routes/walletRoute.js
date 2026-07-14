import express from "express";
import auth from "../middleware/auth.js";

// AUTH
import { register, login, refreshToken } from "../controllers/authController.js";
import { verifyOTP, resendOTP } from "../controllers/otpController.js";

// WALLET
import internalTransfer from "../controllers/transferController.js";
import verifyAccount from "../controllers/verifyAccount.js";
import getBalance from "../controllers/balanceController.js";
import getTransactions from "../controllers/transactionController.js";
import deposit from "../controllers/depositController.js";
import withdraw from "../controllers/withdrawController.js";

// EXTERNAL TRANSFER
import {
  createRecipient,
  makeTransfer,
  verifyTransfer,
  completeTransfer,
} from "../controllers/externalController.js";

// PROFILE
import profile from "../controllers/profile.js";

// UPLOAD
import upload from "../controllers/storage.js";
import avatarController from "../controllers/avatarController.js";

// PIN
import setTransactionsPin from "../controllers/setTransactionPin.js";
import authTransfer from "../middleware/authTransfer.js";

const router = express.Router();


// ================= AUTH =================
router.post("/signup", register);
router.post("/login", login);
router.post("/refresh-token", refreshToken);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);


// ================= WALLET =================
router.get("/balance", auth, getBalance);
router.get("/transactions", auth, getTransactions);

// 👉 SET PIN (NO authTransfer here)
router.post("/transfer-pin", auth, setTransactionsPin);

// 👉 TRANSFER (PIN required here)
router.post("/transfer", auth, authTransfer, internalTransfer);

router.post("/verify-account", auth, verifyAccount);
router.post("/deposit", auth, deposit);
router.post("/withdraw", auth, withdraw);


// ================= EXTERNAL TRANSFER =================
router.post("/external/recipient", auth, createRecipient);
router.post("/external/transfer", auth, makeTransfer);
router.get("/external/transfer/:transfer_code", auth, verifyTransfer);
router.post("/external/transfer/complete", auth, completeTransfer);


// ================= PROFILE =================
router.get("/profile", auth, profile);

router.post(
  "/profile/upload-avatar",
  auth,
  upload.single("avatar"),
  avatarController
);

export default router;