import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["application/pdf", ".pdf"],
]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "Identity document is missing.",
        },
        { status: 400 },
      );
    }

    const extension = allowedTypes.get(file.type);

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          error: "Only JPG, PNG, WEBP and PDF files are allowed.",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "Identity document must be smaller than 5 MB.",
        },
        { status: 400 },
      );
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads",
      "booking-id-proofs",
    );

    await mkdir(uploadDirectory, {
      recursive: true,
    });

    const fileName = `${Date.now()}-${randomUUID()}${extension}`;
    const absolutePath = path.join(uploadDirectory, fileName);

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    await writeFile(absolutePath, fileBuffer);

    return NextResponse.json({
      success: true,
      fileName,
      filePath: `/uploads/booking-id-proofs/${fileName}`,
    });
  } catch (error: any) {
    console.error("Identity document upload error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to upload identity document.",
      },
      { status: 500 },
    );
  }
}