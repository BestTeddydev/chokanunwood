import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromImageWithDocumentAI, parseWeightTextWithDocumentAI, validateDocumentData } from '@/lib/document-ai';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json(
        { success: false, error: 'กรุณาอัปโหลดรูปภาพ' },
        { status: 400 }
      );
    }

    // ตรวจสอบประเภทไฟล์
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(image.type)) {
      return NextResponse.json(
        { success: false, error: 'ประเภทไฟล์ไม่ถูกต้อง กรุณาอัปโหลดไฟล์รูปภาพ (JPG, PNG, GIF)' },
        { status: 400 }
      );
    }

    // ตรวจสอบขนาดไฟล์ (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (image.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'ขนาดไฟล์ใหญ่เกินไป กรุณาอัปโหลดไฟล์ที่มีขนาดไม่เกิน 10MB' },
        { status: 400 }
      );
    }

    // สร้างโฟลเดอร์ uploads ถ้าไม่มี
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      // โฟลเดอร์มีอยู่แล้ว
    }

    // บันทึกไฟล์ชั่วคราว
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const timestamp = Date.now();
    const filename = `temp_${timestamp}_${image.name}`;
    const filepath = join(uploadsDir, filename);
    
    await writeFile(filepath, buffer);

    try {
      // ประมวลผล Document AI
      const documentAIResult = await extractTextFromImageWithDocumentAI(filepath);
      
      // แยกข้อมูลจากข้อความและ entities
      const parsedData = parseWeightTextWithDocumentAI(documentAIResult.text, documentAIResult.confidence, documentAIResult.entities);
      
      // ตรวจสอบความถูกต้อง
      const validationResult = validateDocumentData(parsedData);

      // คำนวณสถิติเพิ่มเติม
      const entityCount = documentAIResult.entities.length;
      const pageCount = documentAIResult.pages.length;

      return NextResponse.json({
        success: true,
        data: {
          documentAIResult: {
            text: documentAIResult.text,
            confidence: documentAIResult.confidence,
            entityCount,
            pageCount,
            entities: documentAIResult.entities,
            pages: documentAIResult.pages
          },
          parsedData,
          validationResult,
          imageInfo: {
            filename: image.name,
            size: image.size,
            type: image.type,
            tempPath: filepath
          }
        }
      });

    } catch (documentAIError) {
      console.error('Document AI processing error:', documentAIError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'เกิดข้อผิดพลาดในการประมวลผล Document AI',
          details: documentAIError instanceof Error ? documentAIError.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Document AI process error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'เกิดข้อผิดพลาดในการประมวลผล',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
