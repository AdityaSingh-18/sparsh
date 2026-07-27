import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "@/lib/aws";
import { pool } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // 1. Frontend admin form se file ke saath category aur title bhi lena h
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const category = formData.get("category") as string; // 'rooms', 'pool', 'gaming', 'events'

    if (!file || !category || !title) {
      return NextResponse.json(
        { error: "File, Title ya Category missing hai!" },
        { status: 400 },
      );
    }

    // File ko buffer mein convert karna
    const buffer = Buffer.from(await file.arrayBuffer());

    // File ka unique naam banana (spaces hata kar)
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;

    // S3 par bhejne ka command (Dynamic folder 'category' ke naam se)
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: `gallery/${category}/${fileName}`,
      Body: buffer,
      ContentType: file.type,
    });

    // S3 par upload kar rahe hain
    await s3Client.send(command);

    // S3 ka public URL banana
    const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/gallery/${category}/${fileName}`;

    // 2. DATABASE MEIN SAVE KARNA (Ye part miss tha tere code me)
    await pool.execute(
      "INSERT INTO gallery_images (category, title, subtitle, image_url) VALUES (?, ?, ?, ?)",
      [category, title, subtitle || "", fileUrl],
    );

    return NextResponse.json({ success: true, url: fileUrl });
  } catch (error: any) {
    console.error("Upload Error:", error);
    return NextResponse.json(
      { error: "S3 par upload ya Database mein save fail ho gaya" },
      { status: 500 },
    );
  }
}