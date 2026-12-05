import { NextRequest, NextResponse } from "next/server";
import { uploadMediaFiles } from "@/lib/mediaUpload";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const validFiles = files.filter((file) => {
      const isValidType =
        file.type.startsWith("image/") || file.type === "application/pdf";
      const isValidSize = file.size <= 5 * 1024 * 1024;
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      return NextResponse.json(
        { error: "Invalid file type or size (max 5MB)" },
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
      error instanceof Error ? error.message : "Upload failed";
    const status = message.includes("not configured") ? 503 : 500;
    console.error("Upload error:", error);
    return NextResponse.json({ error: message }, { status });
  }
}
