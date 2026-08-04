import {
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import {
  NextResponse,
} from "next/server";

import { s3Client } from "@/lib/aws";
import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

const getS3KeyFromUrl = (
  imageUrl: string,
) => {
  const parsedUrl =
    new URL(imageUrl);

  const bucketName =
    process.env.AWS_BUCKET_NAME;

  let key = decodeURIComponent(
    parsedUrl.pathname,
  ).replace(/^\/+/, "");

  if (
    bucketName &&
    key.startsWith(
      `${bucketName}/`,
    )
  ) {
    key = key.slice(
      bucketName.length + 1,
    );
  }

  if (!key) {
    throw new Error(
      "Could not determine the S3 object key.",
    );
  }

  return key;
};

export async function POST(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "gallery",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const body =
      await request.json();

    const id = Number(body?.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid gallery image ID is required.",
        },
        { status: 400 },
      );
    }

    const [rows]: any =
      await pool.execute(
        `
          SELECT image_url
          FROM gallery_images
          WHERE id = ?
          LIMIT 1
        `,
        [id],
      );

    if (
      !Array.isArray(rows) ||
      rows.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Gallery image was not found.",
        },
        { status: 404 },
      );
    }

    const imageUrl = String(
      rows[0].image_url || "",
    );

    if (!imageUrl) {
      return NextResponse.json(
        {
          success: false,
          error:
            "The stored image URL is missing.",
        },
        { status: 400 },
      );
    }

    const bucketName =
      process.env.AWS_BUCKET_NAME;

    if (!bucketName) {
      throw new Error(
        "AWS_BUCKET_NAME is not configured.",
      );
    }

    const s3Key =
      getS3KeyFromUrl(imageUrl);

    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
      }),
    );

    const [deleteResult]: any =
      await pool.execute(
        `
          DELETE FROM gallery_images
          WHERE id = ?
        `,
        [id],
      );

    if (
      !deleteResult?.affectedRows
    ) {
      throw new Error(
        "The gallery database record could not be deleted.",
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Gallery image deleted successfully.",
    });
  } catch (error: unknown) {
    console.error(
      "DELETE Gallery Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete the gallery image.",
      },
      { status: 500 },
    );
  }
}