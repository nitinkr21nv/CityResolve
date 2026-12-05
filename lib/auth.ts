import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function getAuthenticatedUser(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;

  try {
    const decoded = verifyToken(token) as { id?: string; role?: string };
    if (!decoded?.id) return null;

    await connectDB();
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return { error: NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 }) };
  }
  return { user };
}
