import {
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

import { s3Client } from "@/lib/aws";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_PROFILE_PHOTO_SIZE =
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

  return (
    cleanedName ||
    "employee-profile-photo"
  );
};

export async function POST(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "staff",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const formData =
      await request.formData();

    const fileEntry =
      formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Employee profile photo is required.",
        },
        { status: 400 },
      );
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "The selected profile photo is empty.",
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
            "Only JPG, PNG and WEBP profile photos are allowed.",
        },
        { status: 400 },
      );
    }

    if (
      fileEntry.size >
      MAX_PROFILE_PHOTO_SIZE
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Employee profile photo must be smaller than 5 MB.",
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

    const fileBuffer = Buffer.from(
      await fileEntry.arrayBuffer(),
    );

    const safeFileName =
      sanitizeFileName(
        fileEntry.name,
      );

    const fileName =
      `${Date.now()}-` +
      `${randomUUID()}-` +
      safeFileName;

    const key =
      `employees/profile-photos/` +
      fileName;

    /*
     * Upload image to private S3 bucket.
     *
     * The image will be served publicly
     * through CloudFront.
     */
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType:
          fileEntry.type,

        ContentDisposition:
          `inline; filename="${safeFileName}"`,

        // Safe because every image has
        // a unique filename.
        CacheControl:
          "public, max-age=31536000, immutable",
      }),
    );

    /*
     * Normalize the CloudFront domain.
     *
     * Supports:
     *
     * CLOUDFRONT_URL=d14example.cloudfront.net
     *
     * or
     *
     * CLOUDFRONT_URL=https://d14example.cloudfront.net
     */
    const normalizedCloudFrontUrl =
      cloudFrontUrl.startsWith(
        "http://",
      ) ||
      cloudFrontUrl.startsWith(
        "https://",
      )
        ? cloudFrontUrl.replace(
            /\/+$/,
            "",
          )
        : `https://${cloudFrontUrl.replace(
            /\/+$/,
            "",
          )}`;

    /*
     * Encode individual path segments
     * without encoding "/" separators.
     */
    const encodedKey = key
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    /*
     * IMPORTANT:
     * Store/return the CloudFront URL,
     * NOT the private S3 URL.
     */
    const fileUrl =
      `${normalizedCloudFrontUrl}/` +
      encodedKey;

    /*
     * This endpoint uploads only.
     *
     * The returned CloudFront URL is
     * passed to POST /api/staff and
     * saved in employees.profile_photo.
     */
    return NextResponse.json({
      success: true,
      url: fileUrl,
      key,
    });
  } catch (error: unknown) {
    console.error(
      "Employee Profile Photo Upload Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload employee profile photo to AWS S3.",
      },
      { status: 500 },
    );
  }
}