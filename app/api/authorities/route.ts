import { NextRequest, NextResponse } from "next/server";
import user from "@/models/user";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;

  await connectDB();
  const authorities = await user
    .find({ role: "authority" })
    .select("-password -resetPasswordToken -resetPasswordExpires")
    .lean();
  return NextResponse.json(authorities);
}
