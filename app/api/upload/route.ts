import { NextResponse } from "next/server";
import { uploadMediaFiles } from "@/lib/mediaUpload";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const validFiles = files.filter((file) => {
      const isValidType =
        file.type.startsWith("image/") || file.type === "application/pdf";
      const isValidSize = file.size <= 4 * 1024 * 1024;
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      return NextResponse.json(
        { error: "Invalid file type or size (max 4MB)" },
        { status: 400 }
      );
    }

    const uploadedFiles = await uploadMediaFiles(validFiles);

    return NextResponse.json({
      success: true,
      files: uploadedFiles,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    const status = message.includes("not configured") ? 503 : 500;
    console.error("Upload error:", error);
    return NextResponse.json({ error: message }, { status });
  }
}
