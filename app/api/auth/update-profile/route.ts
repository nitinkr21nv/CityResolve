import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import user from "@/models/user";
import { getAuthenticatedUser } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const authUser = await getAuthenticatedUser(req);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email } = body;

    const existingUser = await user.findById(authUser._id);
    if (!existingUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (email && email.toLowerCase() !== existingUser.email) {
      const normalizedEmail = email.toLowerCase();
      const emailExists = await user.findOne({
        email: normalizedEmail,
        _id: { $ne: authUser._id },
      });
      if (emailExists) {
        return NextResponse.json(
          { message: "Email already in use" },
          { status: 400 }
        );
      }
      existingUser.email = normalizedEmail;
    }

    if (name && String(name).trim()) {
      existingUser.name = String(name).trim();
    }

    await existingUser.save();

    return NextResponse.json(
      {
        message: "Profile updated successfully",
        user: {
          name: existingUser.name,
          email: existingUser.email,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { message: "Failed to update profile" },
      { status: 500 }
    );
  }
}
