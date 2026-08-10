import { randomUUID } from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

import { s3Client } from "@/lib/aws";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["application/pdf", ".pdf"],
]);

export async function POST(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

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
          error:
            "Only JPG, PNG, WEBP and PDF files are allowed.",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Identity document must be smaller than 5 MB.",
        },
        { status: 400 },
      );
    }

    const bucketName =
      process.env.AWS_BUCKET_NAME;

    const region =
      process.env.AWS_REGION;

    const cloudFrontUrl =
      process.env.CLOUDFRONT_URL;

    if (
      !bucketName ||
      !region ||
      !cloudFrontUrl
    ) {
      throw new Error(
        "AWS_BUCKET_NAME, AWS_REGION or CLOUDFRONT_URL is missing.",
      );
    }

    const fileBuffer = Buffer.from(
      await file.arrayBuffer(),
    );

    const fileName =
      `${Date.now()}-${randomUUID()}${extension}`;

    const s3Key =
      `booking-id-proofs/${fileName}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
        Body: fileBuffer,
        ContentType: file.type,
        ContentDisposition:
          `inline; filename="${fileName}"`,
      }),
    );

    const normalizedCloudFrontUrl =
      cloudFrontUrl.startsWith("http://") ||
      cloudFrontUrl.startsWith("https://")
        ? cloudFrontUrl.replace(/\/+$/, "")
        : `https://${cloudFrontUrl.replace(
            /\/+$/,
            "",
          )}`;

    const encodedKey = s3Key
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const fileUrl =
      `${normalizedCloudFrontUrl}/${encodedKey}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      fileName: file.name,
      fileType: file.type,
    });
  } catch (error: any) {
    console.error(
      "Identity document upload error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload identity document.",
      },
      { status: 500 },
    );
  }
}