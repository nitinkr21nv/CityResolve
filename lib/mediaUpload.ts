import crypto from "crypto";
import { utapi } from "@/utils/uploadthing";

export interface UploadedMedia {
  url: string;
  name: string;
  key?: string;
}

async function uploadToCloudinary(file: File): Promise<UploadedMedia> {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured");
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "cityresolve";
  const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signatureBase)
    .digest("hex");

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = await response.json();
  return {
    url: data.secure_url,
    name: file.name,
    key: data.public_id,
  };
}

export async function uploadMediaFiles(files: File[]): Promise<UploadedMedia[]> {
  const hasCloudinary = Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  if (hasCloudinary) {
    return Promise.all(files.map((file) => uploadToCloudinary(file)));
  }

  if (process.env.UPLOADTHING_TOKEN) {
    const results = await Promise.all(files.map((file) => utapi.uploadFiles(file)));
    return results.map((res, idx) => {
      if (!res.data?.url) {
        throw new Error(`Upload failed for ${files[idx]?.name || "file"}`);
      }
      return {
        url: res.data.url,
        name: res.data.name,
        key: res.data.key,
      };
    });
  }

  throw new Error(
    "Media storage is not configured. Configure Cloudinary or UploadThing credentials."
  );
}
