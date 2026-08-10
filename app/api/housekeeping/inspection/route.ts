import { randomUUID } from "node:crypto";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { s3Client } from "@/lib/aws";
import { pool } from "@/lib/db";

type RoomRow = RowDataPacket & {
  id: number;
  room_no: string | number;
};

type BookingRow = RowDataPacket & {
  id: number;
  booking_id: number;
  booking_status: string | null;
  is_checked_out: number | boolean;
};

type InspectionRow = RowDataPacket & {
  id: number;
};

type InspectionStatus = "Good" | "Issue" | "Damaged";

type InspectionSelections = Record<string, InspectionStatus | null>;

const hasInvalidValue = (value: FormDataEntryValue | null) => {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  return (
    !normalized ||
    normalized === "null" ||
    normalized === "undefined" ||
    normalized === "0" ||
    normalized === "-"
  );
};

const isInspectionStatus = (value: unknown): value is InspectionStatus =>
  value === "Good" || value === "Issue" || value === "Damaged";

const parseSelections = (value: string): InspectionSelections | null => {
  try {
    const parsed: unknown = JSON.parse(value);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    return Object.fromEntries(
      Object.entries(parsed).map(([key, selection]) => [
        key,
        isInspectionStatus(selection) ? selection : null,
      ]),
    );
  } catch {
    return null;
  }
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const roomIdValue = formData.get("dbId");
    const roomNoValue = formData.get("roomNo");
    const bookingIdValue = formData.get("bookingId");

    const condition = String(formData.get("condition") || "Pending").trim();
    const selections = String(formData.get("selections") || "{}");
    const remarks = String(formData.get("remarks") || "").trim();

    if (hasInvalidValue(roomIdValue) && hasInvalidValue(roomNoValue)) {
      return NextResponse.json(
        {
          success: false,
          error: "Room information is required.",
        },
        { status: 400 },
      );
    }

    if (hasInvalidValue(bookingIdValue)) {
      return NextResponse.json(
        {
          success: false,
          error: "Booking information is required.",
        },
        { status: 400 },
      );
    }

    const parsedSelections = parseSelections(selections);

    const inspectedItems = parsedSelections
      ? Object.values(parsedSelections).filter((value) => value !== null)
      : [];

    if (!parsedSelections || inspectedItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "At least one checklist item must be inspected.",
        },
        { status: 400 },
      );
    }

    const [roomRows] = await pool.execute<RoomRow[]>(
      `
        SELECT id, room_no
        FROM rooms
        WHERE id = ? OR room_no = ?
        LIMIT 1
      `,
      [String(roomIdValue || ""), String(roomNoValue || "")],
    );

    const room = roomRows[0];

    if (!room) {
      return NextResponse.json(
        {
          success: false,
          error: "Room not found.",
        },
        { status: 404 },
      );
    }

    const bookingId = Number(bookingIdValue);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid booking information.",
        },
        { status: 400 },
      );
    }

    const [bookingRows] = await pool.execute<BookingRow[]>(
      `
        SELECT
          rb.id,
          rb.booking_id,
          rb.is_checked_out,
          b.booking_status

        FROM room_bookings rb

        INNER JOIN bookings b
          ON b.id = rb.booking_id

        WHERE
          rb.room_id = ?
          AND rb.booking_id = ?

        ORDER BY rb.id DESC
        LIMIT 1
      `,
      [room.id, bookingId],
    );

    const booking = bookingRows[0];

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          error: "Room booking was not found.",
        },
        { status: 404 },
      );
    }

    if (booking.booking_status !== "Checked Out") {
      return NextResponse.json(
        {
          success: false,
          error:
            "The booking must be marked as Checked Out before the room can be inspected.",
        },
        { status: 409 },
      );
    }

    if (Number(booking.is_checked_out) !== 1) {
      console.error("Housekeeping booking status mismatch:", {
        bookingId,
        roomId: room.id,
        bookingStatus: booking.booking_status,
        isCheckedOut: booking.is_checked_out,
      });

      return NextResponse.json(
        {
          success: false,
          error:
            "The room checkout information is inconsistent. Refresh the page and try again.",
        },
        { status: 409 },
      );
    }

    const [inspectionRows] = await pool.execute<InspectionRow[]>(
      `
        SELECT id
        FROM room_inspections
        WHERE
          room_id = ?
          AND booking_id = ?
        ORDER BY id DESC
        LIMIT 1
      `,
      [room.id, bookingId],
    );

    if (inspectionRows[0]) {
      return NextResponse.json(
        {
          success: false,
          error: "An inspection report already exists for this room booking.",
        },
        { status: 409 },
      );
    }

    const files = formData
      .getAll("images")
      .filter(
        (value): value is File => value instanceof File && value.size > 0,
      );

    const uploadedUrls: string[] = [];

    const bucketName = process.env.AWS_BUCKET_NAME;
    const awsRegion = process.env.AWS_REGION;
    const cloudFrontUrl = process.env.CLOUDFRONT_URL;

    if (files.length > 0 && (!bucketName || !awsRegion || !cloudFrontUrl)) {
      return NextResponse.json(
        {
          success: false,
          error: "AWS S3 or CloudFront image upload configuration is missing.",
        },
        { status: 500 },
      );
    }

    const normalizedCloudFrontUrl = cloudFrontUrl
      ? cloudFrontUrl.startsWith("http://") ||
        cloudFrontUrl.startsWith("https://")
        ? cloudFrontUrl.replace(/\/+$/, "")
        : `https://${cloudFrontUrl.replace(/\/+$/, "")}`
      : "";

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          {
            success: false,
            error: "Only image files can be uploaded.",
          },
          { status: 400 },
        );
      }

      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            error: "Each image must be 5MB or smaller.",
          },
          { status: 400 },
        );
      }

      const extensionSafeName =
        file.name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "") ||
        "inspection-image";

      const objectKey =
        `inspections/${room.id}/${bookingId}/` +
        `${Date.now()}-${randomUUID()}-${extensionSafeName}`;

      const buffer = Buffer.from(await file.arrayBuffer());

      await s3Client.send(
        new PutObjectCommand({
          Bucket: bucketName!,
          Key: objectKey,
          Body: buffer,
          ContentType: file.type || "application/octet-stream",
        }),
      );

      const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");

      uploadedUrls.push(`${normalizedCloudFrontUrl}/${encodedKey}`);
    }

    const [insertResult] = await pool.execute<ResultSetHeader>(
      `
        INSERT INTO room_inspections
        (
          room_id,
          room_no,
          booking_id,
          overall_condition,
          issues_data,
          remarks,
          image_paths
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        room.id,
        room.room_no,
        bookingId,
        condition,
        JSON.stringify(parsedSelections),
        remarks,
        JSON.stringify(uploadedUrls),
      ],
    );

    await pool.execute(
      `
        UPDATE rooms
        SET cleaning_status = 'Completed'
        WHERE id = ?
      `,
      [room.id],
    );

    return NextResponse.json({
      success: true,
      message: "Inspection submitted successfully.",
      reportId: insertResult.insertId,
    });
  } catch (error: unknown) {
    console.error("Housekeeping inspection API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to submit inspection.",
      },
      { status: 500 },
    );
  }
}