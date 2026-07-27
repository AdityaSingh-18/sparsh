import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// 1. AWS S3 Client Setup
const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// 2. MySQL Connection Setup
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function GET() {
  try {
    const [rows] = await pool.query("SELECT id, employee_code, full_name, designation FROM employees");
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ message: "Error fetching employees" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    // Form se saara data nikalna
    const fullName = formData.get("full_name") as string;
    const email = formData.get("email") as string;
    const dob = formData.get("dob") as string;
    const phone = formData.get("phone_number") as string;
    const gender = formData.get("gender") as string;
    const emergencyContact = formData.get("emergency_contact") as string;
    const maritalStatus = formData.get("marital_status") as string;
    const address = formData.get("address") as string;
    const permanentAddress = formData.get("permanent_address") as string;
    
    const department = formData.get("department") as string;
    const designation = formData.get("designation") as string;
    const employmentType = formData.get("employment_type") as string;
    const shift = formData.get("shift") as string;
    const reportingTo = formData.get("reporting_to") as string;
    const joiningDate = formData.get("joining_date") as string;
    const notes = formData.get("notes") as string;
    const monthlySalary = formData.get("monthly_salary") as string;
    
    const photoFile = formData.get("profile_photo") as File | null;

    let profilePhotoUrl = null;

    // 3. AWS S3 Image Upload Logic
    if (photoFile && photoFile.size > 0) {
      const buffer = Buffer.from(await photoFile.arrayBuffer());
      const fileName = `employees/${Date.now()}-${photoFile.name.replace(/\s+/g, '-')}`;

      const uploadParams = {
        Bucket: process.env.AWS_BUCKET_NAME!,
        Key: fileName,
        Body: buffer,
        ContentType: photoFile.type,
      };

      await s3Client.send(new PutObjectCommand(uploadParams));
      profilePhotoUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    }

    // 4. Auto-Generate Employee Code (e.g. EMP-2026-001)
    const currentYear = new Date().getFullYear();
    const prefix = `EMP-${currentYear}-`;

    const [rows]: any = await pool.query(
      `SELECT employee_code FROM employees WHERE employee_code LIKE ? ORDER BY id DESC LIMIT 1`, 
      [`${prefix}%`]
    );

    let newEmployeeCode = `${prefix}001`; // Default agar pehla employee hai
    
    if (rows.length > 0) {
      const lastCode = rows[0].employee_code; // ex: EMP-2026-005
      const lastNumber = parseInt(lastCode.split('-')[2]); // 005 -> 5
      const nextNumber = (lastNumber + 1).toString().padStart(3, '0'); // 6 -> 006
      newEmployeeCode = `${prefix}${nextNumber}`;
    }

    // 5. Insert into Database
    const insertQuery = `
      INSERT INTO employees (
        employee_code, full_name, email, dob, phone_number, profile_photo, 
        gender, emergency_contact, marital_status, address, permanent_address, 
        department, designation, employment_type, shift, reporting_to, joining_date, notes, monthly_salary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      newEmployeeCode, fullName, email, dob, phone, profilePhotoUrl,
      gender, emergencyContact, maritalStatus, address, permanentAddress,
      department, designation, employmentType, shift, reportingTo, joiningDate, notes, monthlySalary // YE NAYA ADD KIYA
    ];

    const [result] = await pool.query(insertQuery, values);

    return NextResponse.json({ 
      success: true, 
      message: "Employee added successfully", 
      employeeCode: newEmployeeCode 
    }, { status: 201 });

  } catch (error) {
    console.error("Error adding employee:", error);
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}