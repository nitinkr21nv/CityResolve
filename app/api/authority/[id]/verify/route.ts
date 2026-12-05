import { NextResponse, NextRequest } from "next/server";
import user from "@/models/user";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin(req);
    if ("error" in auth) return auth.error;

    await connectDB();
    const { id } = await params;
    const { status } = await req.json();

    if (!["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    const updated = await user
      .findByIdAndUpdate(id, { authorityVerified: status }, { new: true })
      .select("-password");
    if (!updated) {
      return NextResponse.json({ message: "Authority not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Authority status updated successfully", authority: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating authority status:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
