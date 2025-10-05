import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromImage } from '@/lib/ocr';
import { PREDEFINED_TEMPLATES } from '@/lib/ocr-template';
import connectDB from '@/lib/mongodb';
import { OCRTemplate } from '@/models/OCRTemplate';
import { writeFile } from 'fs/promises';
import { join } from 'path';

// POST - ประมวลผล OCR พร้อม template
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    const templateId = formData.get('templateId') as string;
    const useDefaultTemplate = formData.get('useDefault') === 'true';
    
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
    
    // บันทึกไฟล์ชั่วคราว
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const timestamp = Date.now();
    const filename = `temp_${timestamp}_template_ocr.jpg`;
    const filepath = join(process.cwd(), 'public', 'uploads', filename);
    
    await writeFile(filepath, buffer);
    
    try {
      // เลือก template
      let template = null;
      
      if (templateId) {
        // ใช้ template ที่ระบุ
        await connectDB();
        const dbTemplate = await OCRTemplate.findById(templateId);
        if (dbTemplate) {
          template = {
            id: dbTemplate._id.toString(),
            name: dbTemplate.name,
            description: dbTemplate.description,
            imageWidth: dbTemplate.imageWidth,
            imageHeight: dbTemplate.imageHeight,
            fields: dbTemplate.fields,
            createdAt: dbTemplate.createdAt,
            updatedAt: dbTemplate.updatedAt,
          };
        }
      } else if (useDefaultTemplate) {
        // ใช้ default template
        await connectDB();
        const defaultTemplate = await OCRTemplate.findOne({ isDefault: true, isActive: true });
        if (defaultTemplate) {
          template = {
            id: defaultTemplate._id.toString(),
            name: defaultTemplate.name,
            description: defaultTemplate.description,
            imageWidth: defaultTemplate.imageWidth,
            imageHeight: defaultTemplate.imageHeight,
            fields: defaultTemplate.fields,
            createdAt: defaultTemplate.createdAt,
            updatedAt: defaultTemplate.updatedAt,
          };
        } else {
          // ใช้ predefined template
          template = PREDEFINED_TEMPLATES.weightReceipt;
        }
      }
      
      // ประมวลผล OCR
      const ocrResult = await extractTextFromImage(filepath, template || undefined);
      
      return NextResponse.json({
        success: true,
        ocrResult,
        templateData: ocrResult.templateData,
        imagePath: `/uploads/${filename}`,
        templateUsed: template ? template.name : 'ไม่ได้ใช้ template'
      });
    } catch (ocrError) {
      console.error('OCR processing error:', ocrError);
      return NextResponse.json(
        { error: 'เกิดข้อผิดพลาดในการประมวลผล OCR' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error processing OCR with template:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการประมวลผล' },
      { status: 500 }
    );
  }
}
