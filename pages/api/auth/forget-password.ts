import type { NextApiRequest, NextApiResponse } from "next";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import crypto from "crypto";
import nodemailer from "nodemailer";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  try {
    await connectDB();

    const { email, locale = "en" } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ code: "userNotFound" });
    }

    if (!process.env.EMAIL || !process.env.PASSWORD) {
      return res.status(503).json({
        code: "emailNotConfigured",
        message: "Password reset email service is optional and not configured on this server.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ||
      (req.headers.origin ? String(req.headers.origin) : "http://localhost:3000");
    const resetLink = `${baseUrl}/${locale}/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: user.email,
      subject: `CityResolve Password Reset`,
      html: `
        <div style="font-family:sans-serif;font-size:15px;color:#0F172A;">
          <h2 style="color:#0F172A;margin-bottom:8px;">CityResolve Account Recovery</h2>
          <p>You requested a password reset for your CityResolve account.</p>
          <p>
            <a href="${resetLink}" style="display:inline-block;padding:10px 18px;background:#0D9488;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a>
          </p>
          <p style="font-size:13px;color:#475569;">
            Or copy and paste this link into your browser:<br />
            <a href="${resetLink}" style="color:#0D9488;">${resetLink}</a>
          </p>
          <p style="font-size:12px;color:#64748B;">This link is valid for 1 hour.</p>
        </div>
      `,
    });

    return res.status(200).json({ code: "resetLinkSent" });
  } catch (err) {
    console.error("Error in forgot-password route:", err);
    return res.status(500).json({ code: "serverError" });
  }
}
