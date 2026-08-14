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

type StaffUploadAction =
  | "add"
  | "edit";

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

const normalizeUploadAction = (
  request: Request,
): StaffUploadAction => {
  const url =
    new URL(request.url);

  const action =
    String(
      url.searchParams.get(
        "action",
      ) || "add",
    )
      .trim()
      .toLowerCase();

  return action === "edit"
    ? "edit"
    : "add";
};

export async function POST(
  request: Request,
) {
  const uploadAction =
    normalizeUploadAction(
      request,
    );

  const authorization =
    await requirePermissionApi(
      "staff",
      uploadAction,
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
            "Only JPG, JPEG, PNG and WEBP profile photos are allowed.",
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

    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType:
          fileEntry.type,

        ContentDisposition:
          `inline; filename="${safeFileName}"`,

        CacheControl:
          "public, max-age=31536000, immutable",
      }),
    );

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

    const encodedKey = key
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const fileUrl =
      `${normalizedCloudFrontUrl}/` +
      encodedKey;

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