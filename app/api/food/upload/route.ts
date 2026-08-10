import {
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import {
  NextResponse,
} from "next/server";

import { s3Client } from "@/lib/aws";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_IMAGE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES =
  new Map<string, string>([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
  ]);

const sanitizeFileName = (
  fileName: string,
) => {
  const cleanedName = fileName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleanedName || "food-image";
};

export async function POST(
  request: Request,
) {
  try {
    const formData =
      await request.formData();

    const fileEntry =
      formData.get("file");

    if (
      !(fileEntry instanceof File)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Food image file is required.",
        },
        { status: 400 },
      );
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "The selected image file is empty.",
        },
        { status: 400 },
      );
    }

    const extension =
      ALLOWED_IMAGE_TYPES.get(
        fileEntry.type,
      );

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Only JPG, PNG and WEBP images are allowed.",
        },
        { status: 400 },
      );
    }

    if (
      fileEntry.size >
      MAX_IMAGE_SIZE
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Food image must be smaller than 5 MB.",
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
        "AWS S3 or CloudFront configuration is missing.",
      );
    }

    const safeFileName =
      sanitizeFileName(
        fileEntry.name,
      );

    const uniqueFileName =
      `${Date.now()}-` +
      `${randomUUID()}-` +
      `${safeFileName}` +
      `${
        safeFileName.endsWith(
          extension,
        )
          ? ""
          : extension
      }`;

    const key =
      `food-items/` +
      uniqueFileName;

    const buffer = Buffer.from(
      await fileEntry.arrayBuffer(),
    );

    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: fileEntry.type,
        ContentDisposition:
          `inline; filename="${safeFileName}"`,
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

    const encodedKey = key
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const fileUrl =
      `${normalizedCloudFrontUrl}/${encodedKey}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      key,
    });
  } catch (error: unknown) {
    console.error(
      "Food Image Upload Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload food image to AWS S3.",
      },
      { status: 500 },
    );
  }
}