import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromImageWithDocumentAIBuffer, parseWeightTextWithDocumentAI } from '@/lib/document-ai';

// POST - ประมวลผล OCR สำหรับใบเสร็จ
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'กรุณาอัปโหลดรูปภาพ' },
        { status: 400 }
      );
    }
    
    // ตรวจสอบประเภทไฟล์
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น' },
        { status: 400 }
      );
    }
    
    // แปลงไฟล์เป็น buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // กำหนด mimeType จาก file type
    const mimeType = file.type || 'image/jpeg';
    
    try {
      // ประมวลผล Document AI จาก buffer โดยตรง
      const ocrResult = await extractTextFromImageWithDocumentAIBuffer(buffer, mimeType);
      const parsedData = parseWeightTextWithDocumentAI(ocrResult.text, ocrResult.confidence, ocrResult.entities);
      
      return NextResponse.json({
        success: true,
        ocrResult,
        parsedData
      });
    } catch (ocrError) {
      console.error('Document AI processing error:', ocrError);
      return NextResponse.json(
        { error: 'เกิดข้อผิดพลาดในการประมวลผล Document AI' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error processing OCR:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการประมวลผล' },
      { status: 500 }
    );
  }
}
