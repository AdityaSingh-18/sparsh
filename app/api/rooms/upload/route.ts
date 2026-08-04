import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { s3Client } from "@/lib/aws";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RoomImageType = "cover" | "gallery";

type RoomUploadAction =
  | "add"
  | "edit";

const normalizeUploadAction = (
  value: FormDataEntryValue | null,
): RoomUploadAction | null => {
  const action = String(value || "")
    .trim()
    .toLowerCase();

  if (action === "add" || action === "edit") {
    return action;
  }
  return null;
};

const normalizeImageType = (
  value: FormDataEntryValue | null,
): RoomImageType | null => {
  const imageType = String(value || "")
    .trim()
    .toLowerCase();

  if (
    imageType === "cover" ||
    imageType === "gallery"
  ) {
    return imageType;
  }

  return null;
};

const sanitizeFileName = (fileName: string) => {
  const cleanedName = fileName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleanedName || "room-image";
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const uploadAction =
      normalizeUploadAction(
        formData.get("action"),
      );

    if (!uploadAction) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Upload action must be either "add" or "edit".',
        },
        { status: 400 },
      );
    }

    const authorization =
      await requirePermissionApi(
        "rooms",
        uploadAction,
      );

    if (!authorization.authorized) {
      return authorization.response;
    }

    const fileEntry = formData.get("file");
    const imageType = normalizeImageType(
      formData.get("type"),
    );

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "Room image file is required.",
        },
        { status: 400 },
      );
    }

    if (!imageType) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Image type must be either "cover" or "gallery".',
        },
        { status: 400 },
      );
    }

    if (!fileEntry.type.startsWith("image/")) {
      return NextResponse.json(
        {
          success: false,
          error: "Only image files can be uploaded.",
        },
        { status: 400 },
      );
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "The selected image file is empty.",
        },
        { status: 400 },
      );
    }

    const bucketName =
      process.env.AWS_BUCKET_NAME;
    const region = process.env.AWS_REGION;

    if (!bucketName || !region) {
      throw new Error(
        "AWS bucket configuration is missing.",
      );
    }

    const buffer = Buffer.from(
      await fileEntry.arrayBuffer(),
    );

    const safeFileName = sanitizeFileName(
      fileEntry.name,
    );

    const uniqueFileName = `${Date.now()}-${randomUUID()}-${safeFileName}`;

    const key = `rooms/${imageType}/${uniqueFileName}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType:
          fileEntry.type ||
          "application/octet-stream",
      }),
    );

    const fileUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;

    /*
     * This endpoint only uploads the image to AWS S3.
     * It does not insert anything into gallery_images.
     * The returned URL is stored in formData and is later
     * saved in rooms.cover_image or rooms.gallery by the
     * existing room POST/PUT APIs.
     */
    return NextResponse.json({
      success: true,
      url: fileUrl,
      type: imageType,
    });
  } catch (error: unknown) {
    console.error(
      "Room Image Upload Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload room image to AWS S3.",
      },
      { status: 500 },
    );
  }
}