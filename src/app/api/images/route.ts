import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Seller } from '@/models/Seller';
import { resizeImage, createThumbnail } from '@/lib/upload';
import { extractTextFromImageWithDocumentAI, parseWeightTextWithDocumentAI, validateDocumentData } from '@/lib/document-ai';
import path from 'path';
import fs from 'fs';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    // ดึงข้อมูลผู้ใช้จาก header หรือ cookie
    const userId = request.headers.get('x-user-id') || request.cookies.get('userId')?.value;
    
    // ถ้าไม่มี userId ให้ใช้ default seller สำหรับทดสอบ
    let seller;
    if (userId) {
      seller = await Seller.findOne({ userId });
      if (!seller) {
        return NextResponse.json(
          { error: 'ไม่พบข้อมูลผู้ขาย' },
          { status: 404 }
        );
      }
    } else {
      // สร้าง default seller สำหรับทดสอบ
      seller = await Seller.findOne() || new Seller({
        businessName: 'ร้านทดสอบ',
        ownerName: 'ผู้ทดสอบ',
        phone: '0812345678',
        address: 'ที่อยู่ทดสอบ',
        licensePlate: 'กข-1234'
      });
      await seller.save();
    }

    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'กรุณาแนบไฟล์รูปภาพ' },
        { status: 400 }
      );
    }

    // ตรวจสอบประเภทไฟล์
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'กรุณาอัพโหลดไฟล์รูปภาพเท่านั้น (JPEG, PNG, GIF, WebP)' },
        { status: 400 }
      );
    }

    // ตรวจสอบขนาดไฟล์ (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'ขนาดไฟล์ต้องไม่เกิน 10MB' },
        { status: 400 }
      );
    }

    // สร้างชื่อไฟล์ที่ไม่ซ้ำ
    const timestamp = Date.now();
    const fileExtension = path.extname(file.name);
    const fileName = `receipt-${timestamp}-${Math.round(Math.random() * 1E9)}${fileExtension}`;
    const thumbnailName = `thumb-${fileName}`;

    // สร้างโฟลเดอร์สำหรับเก็บไฟล์
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    const imagePath = path.join(uploadDir, fileName);
    const thumbnailPath = path.join(uploadDir, thumbnailName);

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // บันทึกไฟล์ต้นฉบับ
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    fs.writeFileSync(imagePath, buffer);

    // สร้าง thumbnail
    try {
      await createThumbnail(imagePath, thumbnailPath, 300);
    } catch (thumbError) {
      console.error('Thumbnail creation error:', thumbError);
      // ใช้รูปต้นฉบับเป็น thumbnail ถ้าสร้างไม่ได้
      fs.copyFileSync(imagePath, thumbnailPath);
    }

    // ปรับขนาดรูปภาพหลัก
    const resizedPath = path.join(uploadDir, `resized-${fileName}`);
    try {
      await resizeImage(imagePath, resizedPath, 1200);
    } catch (resizeError) {
      console.error('Image resize error:', resizeError);
      // ใช้รูปต้นฉบับถ้าปรับขนาดไม่ได้
      fs.copyFileSync(imagePath, resizedPath);
    }

    // เริ่มประมวลผล Document AI จริง
    const startTime = Date.now();
    
    try {
      // อ่านข้อความจากรูปภาพด้วย Document AI
      const documentAIResult = await extractTextFromImageWithDocumentAI(resizedPath);
      
      // แยกข้อมูลจากข้อความและ entities
      const parsedData = parseWeightTextWithDocumentAI(documentAIResult.text, documentAIResult.confidence, documentAIResult.entities);
      
      // ตรวจสอบความถูกต้องของข้อมูล
      const validationResult = validateDocumentData(parsedData);
      
      const processingTime = Date.now() - startTime;

      // ลบไฟล์ที่ปรับขนาดแล้ว
      if (fs.existsSync(resizedPath)) {
        fs.unlinkSync(resizedPath);
      }

      return NextResponse.json({
        message: 'ประมวลผลสำเร็จ',
        data: {
          imagePath: `/uploads/${fileName}`,
          thumbnailPath: `/uploads/${thumbnailName}`,
          originalFileName: file.name,
          parsedData: parsedData,
          validationResult: validationResult,
          documentAIResult: documentAIResult,
          processingTime: processingTime
        }
      });

    } catch (documentAIError) {
      console.error('Document AI processing error:', documentAIError);
      
      // ส่งข้อมูลกลับแม้ Document AI จะล้มเหลว
      return NextResponse.json({
        message: 'อัพโหลดสำเร็จ แต่ประมวลผล Document AI ล้มเหลว',
        data: {
          imagePath: `/uploads/${fileName}`,
          thumbnailPath: `/uploads/${thumbnailName}`,
          originalFileName: file.name,
          parsedData: {
            receiptNumber: '',
            dateTimeIn: '',
            dateTimeOut: '',
            licensePlate: '',
            weightIn: 0,
            weightOut: 0,
            netWeight: 0,
            grossWeight: 0,
            tareWeight: 0,
            price: 0,
            totalAmount: 0,
            balance: 0,
            deductMoney: 0,
            confidence: 0
          },
          validationResult: {
            isValid: false,
            score: 0,
            issues: ['Document AI processing failed']
          },
          documentAIResult: { text: '', confidence: 0, entities: [], pages: [] },
          processingTime: Date.now() - startTime
        }
      });
    }

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัพโหลด' },
      { status: 500 }
    );
  }
}