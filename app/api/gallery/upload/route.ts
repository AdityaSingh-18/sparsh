import {
  DeleteObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import {
  randomUUID,
} from "node:crypto";
import {
  NextResponse,
} from "next/server";

import { s3Client } from "@/lib/aws";
import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES =
  new Map<string, string>([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
  ]);

const GALLERY_CATEGORIES = [
  "pool",
  "rooms",
  "events",
  "gaming",
] as const;

type GalleryCategory =
  (typeof GALLERY_CATEGORIES)[number];

const normalizeCategory = (
  value:
    FormDataEntryValue | null,
): GalleryCategory | null => {
  const category = String(
    value || "",
  ).trim();

  return GALLERY_CATEGORIES.includes(
    category as GalleryCategory,
  )
    ? (category as GalleryCategory)
    : null;
};

const categoryFolder: Record<
  GalleryCategory,
  string
> = {
  pool: "pool",
  rooms: "rooms",
  events: "events",
  gaming: "gaming",
};

const sanitizeFileName = (
  fileName: string,
) => {
  const cleanedName = fileName
    .trim()
    .toLowerCase()
    .replace(
      /[^a-z0-9._-]/g,
      "-",
    )
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return (
    cleanedName ||
    "gallery-image"
  );
};

export async function POST(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "gallery",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let uploadedKey:
    string | null = null;

  try {
    const formData =
      await request.formData();

    const fileEntry =
      formData.get("file");

    const title = String(
      formData.get("title") || "",
    ).trim();

    const subtitle = String(
      formData.get("subtitle") ||
        "",
    ).trim();

    const category =
      normalizeCategory(
        formData.get("category"),
      );

    if (
      !(fileEntry instanceof File)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Gallery image file is required.",
        },
        { status: 400 },
      );
    }

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Image title is required.",
        },
        { status: 400 },
      );
    }

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Category must be pool, rooms, events, or gaming.",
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
      MAX_FILE_SIZE
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "The image must be 5 MB or smaller.",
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

    uploadedKey =
      `gallery/` +
      `${categoryFolder[category]}/` +
      uniqueFileName;

    const buffer = Buffer.from(
      await fileEntry.arrayBuffer(),
    );

    /*
     * Upload the image to S3.
     *
     * The S3 bucket can remain private.
     * CloudFront will serve the image.
     */
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: uploadedKey,
        Body: buffer,
        ContentType:
          fileEntry.type,
        ContentDisposition:
          `inline; filename="${safeFileName}"`,

        // Every image receives a unique key,
        // so long-term CloudFront/browser
        // caching is safe.
        CacheControl:
          "public, max-age=31536000, immutable",
      }),
    );

    /*
     * Normalize CloudFront URL.
     *
     * Supports both:
     *
     * CLOUDFRONT_URL=d14example.cloudfront.net
     *
     * and:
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
     * Encode each part of the S3 key
     * without encoding "/" itself.
     */
    const encodedKey =
      uploadedKey
        .split("/")
        .map(encodeURIComponent)
        .join("/");

    /*
     * Use CloudFront URL instead
     * of direct S3 URL.
     */
    const fileUrl =
      `${normalizedCloudFrontUrl}/${encodedKey}`;

    /*
     * Save CloudFront URL
     * in the database.
     */
    await pool.execute(
      `
        INSERT INTO gallery_images
        (
          category,
          title,
          subtitle,
          image_url
        )
        VALUES (?, ?, ?, ?)
      `,
      [
        category,
        title,
        subtitle,
        fileUrl,
      ],
    );

    return NextResponse.json(
      {
        success: true,
        url: fileUrl,
        key: uploadedKey,
        category,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    /*
     * If the S3 upload succeeded
     * but database insertion failed,
     * remove the uploaded S3 object.
     */
    if (uploadedKey) {
      try {
        const bucketName =
          process.env
            .AWS_BUCKET_NAME;

        if (bucketName) {
          await s3Client.send(
            new DeleteObjectCommand({
              Bucket: bucketName,
              Key: uploadedKey,
            }),
          );
        }
      } catch (cleanupError) {
        console.error(
          "Gallery S3 cleanup error:",
          cleanupError,
        );
      }
    }

    console.error(
      "Gallery Upload Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload the gallery image.",
      },
      { status: 500 },
    );
  }
}