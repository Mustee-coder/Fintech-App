

import bcrypt from "bcryptjs";
import OTP from "../models/OTP.js";
import User from "../models/User.js";
import { generateOTP } from "../utils/generateOTP.js";
import { sendEmail } from "../utils/sendEmail.js";


//  VERIFY OTP 
export const verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({ message: "UserId and OTP required" });
    }

    const record = await OTP.findOne({ userId, purpose: "signup" });

    if (!record) {
      return res.status(400).json({ message: "OTP not found" });
    }

    if (record.expiresAt < Date.now()) {
      await OTP.deleteMany({ userId, purpose: "signup" });
      return res.status(400).json({ message: "OTP expired" });
    }

    if (record.attempts >= 3) {
      return res.status(429).json({ message: "Too many attempts" });
    }

    const isMatch = await bcrypt.compare(otp, record.otp);

    if (!isMatch) {
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        message: `Invalid OTP (${record.attempts}/3)`,
      });
    }

    await User.updateOne(
      { _id: userId },
      { isVerified: true }
    );

    await OTP.deleteMany({ userId, purpose: "signup" });

    return res.json({
      message: "Account verified successfully",
      success: true,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Verification failed" });
  }
};

export const resendOTP = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "UserId required" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existing = await OTP.findOne({ userId, purpose: "signup" });

    if (existing && existing.resendAllowedAt > Date.now()) {
      const waitTime = Math.ceil(
        (existing.resendAllowedAt - Date.now()) / 1000
      );

      return res.status(429).json({
        message: `Wait ${waitTime}s before resending OTP`,
      });
    }

    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await OTP.findOneAndUpdate(
      { userId, purpose: "signup" },
      {
        userId,
        purpose: "signup",
        otp: hashedOtp,
        attempts: 0,
        expiresAt: Date.now() + 5 * 60 * 1000,
        resendAllowedAt: Date.now() + 60 * 1000,
      },
      { upsert: true, new: true }
    );

    await sendEmail(
      user.email,
      "Your OTP Code",
      `Your OTP is: ${otp}. It expires in 5 minutes.`
    );

    return res.json({
      message: "OTP sent successfully",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to resend OTP" });
  }
};