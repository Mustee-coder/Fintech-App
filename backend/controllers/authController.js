import User from "../models/User.js";
import Wallet from "../models/Wallet.js";
import OTP from "../models/OTP.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateOTP } from "../utils/generateOTP.js";
import { sendEmail } from "../utils/sendEmail.js";


// Generate UNIQUE 10-digit account number

export const generateUniqueAccountNumber = async () => {
  let accountNumber;
  let exists = true;

  while (exists) {
    accountNumber = Math.floor(
      1000000000 + Math.random() * 9000000000
    ).toString();

    exists = await Wallet.findOne({ accountNumber });
  }

  return accountNumber;
};



// REGISTER

export const register = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be 8+ chars, include uppercase, number & special char",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({ message: "Phone already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (NOT VERIFIED YET)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      isVerified: false,
    });

    // Create wallet
    const accountNumber = await generateUniqueAccountNumber();

    await Wallet.create({
      userId: user._id,
      accountNumber,
      accountName: user.name,
      balance: 0,
    });

    // Generate OTP
    const otpCode = generateOTP();

    await OTP.create({
      userId: user._id,
      otp: otpCode,
      purpose: "signup",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendEmail(
  user.email,
  "Your OTP Code",
  `Your OTP is: ${otpCode}. It will expire in 5 minutes.`
);


    return res.status(201).json({
  message: "User registered. Verify OTP to continue",
  userId: user._id,
});

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Registration failed" });
  }
};



// LOGIN

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password required" });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
  return res.status(400).json({ message: "Invalid credentials" });
}

    // compare password 
   const isMatch = await bcrypt.compare(password, user.password);

if (!isMatch) {
  return res.status(400).json({ message: "Invalid credentials" });
}

//  check verification
if (!user.isVerified) {
  return res.status(403).json({
    message: "Please verify your account",
    requiresOtp: true,
    userId: user._id,
  });
}
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    if (user.refreshTokens.length >= 5) {
  user.refreshTokens.shift();
}

user.refreshTokens.push({
  token: refreshToken,
  createdAt: new Date(),
});

    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });

    return res.json({
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Login failed" });
  }
};



// REFRESH TOKEN

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(403).json({ message: "User not found" });
    }

    const validToken = user.refreshTokens.find(
      (t) => t.token === token
    );

    if (!validToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.json({ accessToken: newAccessToken });
  } catch (error) {
    console.error(error);
    return res.status(403).json({
      message: "Token expired or invalid",
    });
  }
};



// LOGOUT

export const logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      const decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET
      );

      const user = await User.findById(decoded.userId);

      if (user) {
        user.refreshTokens = user.refreshTokens.filter(
          (t) => t.token !== token
        );

        await user.save();
      }
    }

    res.clearCookie("refreshToken");

    return res.json({
      message: "Logged out successfully",
    });
  } catch (error) {
    res.clearCookie("refreshToken");
    return res.json({ message: "Logged out" });
  }
};
