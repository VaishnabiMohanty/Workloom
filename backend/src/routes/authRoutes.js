import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import express from "express";
import nodemailer from "nodemailer";
import User from "../models/User.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// Generates a random 5-digit OTP where all 5 digits are unique (e.g. "49107")
function generateUnique5DigitOtp() {
  const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return digits.slice(0, 5).join("");
}

function normalizeIdentifier(raw = "") {
  const trimmed = raw.trim();
  if (trimmed.includes("@")) {
    return { email: trimmed.toLowerCase(), phone: null };
  }
  return { email: null, phone: trimmed.replace(/\s+/g, "") };
}

function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const cleanEmail = email?.trim() ? email.trim().toLowerCase() : undefined;
    const cleanPhone = phone?.trim() ? phone.trim().replace(/\s+/g, "") : undefined;

    if (!name || !password || (!cleanEmail && !cleanPhone)) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const orQuery = [];
    if (cleanEmail) orQuery.push({ email: cleanEmail });
    if (cleanPhone) orQuery.push({ phone: cleanPhone });

    const existing = await User.findOne({ $or: orQuery });
    if (existing) {
      return res.status(409).json({ message: "Account already exists with that email." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      role: role === "admin" ? "admin" : "member",
    });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      token,
      user: { id: user._id, _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar || "" },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Registration failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const rawId = req.body.identifier || req.body.email || req.body.phone;
    const { password } = req.body;
    if (!rawId || !password) {
      return res.status(400).json({ message: "Email/phone and password are required." });
    }

    const { email, phone } = normalizeIdentifier(rawId);
    const user = await User.findOne(email ? { email } : { phone });
    if (!user) return res.status(401).json({ message: "Invalid credentials." });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials." });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({
      token,
      user: { id: user._id, _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar || "" },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Login failed" });
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier?.trim()) {
      return res.status(400).json({ message: "Enter your registered email." });
    }

    const { email, phone } = normalizeIdentifier(identifier);
    const user = await User.findOne(email ? { email } : { phone });

    if (!user) {
      console.log(`[FORGOT PASSWORD] No registered user found for: ${email || phone}`);
      return res.json({ message: "If an account exists, a 5-digit OTP has been sent." });
    }

    const otp = generateUnique5DigitOtp();
    user.resetOtpHash = crypto.createHash("sha256").update(otp).digest("hex");
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    if (email) {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log("[FORGOT PASSWORD] EMAIL_USER or EMAIL_PASS missing in .env!");
        console.log(`[DEV OTP] for ${email}: ${otp}`);
      } else {
        const transporter = createTransporter();
        await transporter.sendMail({
          from: `"Workloom" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "Your Workloom Password Reset OTP",
          text: `Your Workloom password reset OTP is ${otp}. It expires in 10 minutes. For your security, do not share this OTP with anyone.`,
          html: `
            <div style="font-family: Inter, Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 24px; border-radius: 12px; background: #16102b; color: #f5f3ff;">
              <h2 style="margin: 0 0 8px;">Workloom</h2>
              <p style="margin: 0 0 16px; color: #c4b5fd;">
                Use the random 5-digit OTP below to reset your password. It expires in <strong>10 minutes</strong>.
              </p>
              <div style="font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 14px 20px; background: #2d1f57; border-radius: 8px; text-align: center; color: #ffffff;">
                ${otp}
              </div>
              <p style="margin: 18px 0 0; padding: 10px 12px; background: rgba(239, 68, 68, 0.15); border-left: 3px solid #f87171; border-radius: 4px; font-size: 13px; color: #fecaca;">
                <strong>Security Warning:</strong> Do not share this OTP with anyone. Workloom will never ask for your OTP.
              </p>
              <p style="margin: 14px 0 0; font-size: 12px; color: #a1a1aa;">
                If you didn't request a password reset, you can safely ignore this email.
              </p>
            </div>
          `,
        });
        console.log(`[EMAIL SENT] OTP sent to ${email}`);
      }
    } else if (phone) {
      // SMS requires an SMS provider (Twilio / Fast2SMS). Logged here until connected:
      console.log(`[DEV SMS OTP] for ${phone}: ${otp}`);
    }

    res.json({ message: "If an account exists, a 5-digit OTP has been sent." });
  } catch (err) {
    console.error("[OTP SEND ERROR]:", err.message);
    res.status(500).json({ message: err.message || "Could not send OTP" });
  }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res) => {
  try {
    const { identifier, otp, newPassword } = req.body;
    if (!identifier || !otp || !newPassword) {
      return res.status(400).json({ message: "Identifier, OTP, and new password are required." });
    }

    if (!/^\d{5}$/.test(otp) || new Set(otp).size !== 5) {
      return res.status(400).json({ message: "OTP must be 5 different digits." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const { email, phone } = normalizeIdentifier(identifier);
    const user = await User.findOne(email ? { email } : { phone });
    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    if (user.resetOtpExpires < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Request a new one." });
    }

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    if (otpHash !== user.resetOtpHash) {
      return res.status(400).json({ message: "Invalid OTP." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    await user.save();

    res.json({ message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Password reset failed" });
  }
});


// PATCH /api/auth/me — update current user's name & avatar in MongoDB
router.patch("/me", protect, async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body.avatar === "string") {
      updates.avatar = req.body.avatar;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      user: { id: user._id, _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar || "" },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not update profile" });
  }
});
export default router;