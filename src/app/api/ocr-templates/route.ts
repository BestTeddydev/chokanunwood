import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { OCRTemplate } from '@/models/OCRTemplate';
import { PREDEFINED_TEMPLATES } from '@/lib/ocr-template';

// GET - ดึงรายการ templates
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');
    const isDefault = searchParams.get('isDefault');
    
    const query: any = {};
    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }
    if (isDefault !== null) {
      query.isDefault = isDefault === 'true';
    }
    
    const templates = await OCRTemplate.find(query).sort({ createdAt: -1 });
    
    return NextResponse.json({ templates });
  } catch (error) {
    console.error('Error fetching OCR templates:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' },
      { status: 500 }
    );
  }
}

// POST - สร้าง template ใหม่
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { name, description, imageWidth, imageHeight, fields, isDefault } = body;
    
    // ตรวจสอบข้อมูลที่จำเป็น
    if (!name || !imageWidth || !imageHeight || !fields || fields.length === 0) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด' },
        { status: 400 }
      );
    }
    
    // ถ้าเป็น default ให้ unset templates อื่น
    if (isDefault) {
      await OCRTemplate.updateMany({}, { isDefault: false });
    }
    
    const newTemplate = new OCRTemplate({
      name,
      description,
      imageWidth,
      imageHeight,
      fields,
      isActive: true,
      isDefault: isDefault || false
    });
    
    await newTemplate.save();
    
    return NextResponse.json({ 
      message: 'สร้าง template สำเร็จ',
      template: newTemplate 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating OCR template:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างข้อมูล' },
      { status: 500 }
    );
  }
}

// PUT - อัปเดต template
export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'กรุณาระบุ template ID' },
        { status: 400 }
      );
    }
    
    // ถ้าเป็น default ให้ unset templates อื่น
    if (updateData.isDefault) {
      await OCRTemplate.updateMany({ _id: { $ne: id } }, { isDefault: false });
    }
    
    const updatedTemplate = await OCRTemplate.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true }
    );
    
    if (!updatedTemplate) {
      return NextResponse.json(
        { error: 'ไม่พบ template ที่ระบุ' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      message: 'อัปเดต template สำเร็จ',
      template: updatedTemplate 
    });
  } catch (error) {
    console.error('Error updating OCR template:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล' },
      { status: 500 }
    );
  }
}

// DELETE - ลบ template
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'กรุณาระบุ template ID' },
        { status: 400 }
      );
    }
    
    const deletedTemplate = await OCRTemplate.findByIdAndDelete(id);
    
    if (!deletedTemplate) {
      return NextResponse.json(
        { error: 'ไม่พบ template ที่ระบุ' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      message: 'ลบ template สำเร็จ'
    });
  } catch (error) {
    console.error('Error deleting OCR template:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบข้อมูล' },
      { status: 500 }
    );
  }
}
