import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { ReceiptFormat } from '@/models/ReceiptFormat';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'ไม่มีสิทธิ์เข้าถึง' },
        { status: 403 }
      );
    }

    const { name, config } = await request.json();

    if (!name || !config) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลให้ครบถ้วน' },
        { status: 400 }
      );
    }

    const receiptFormat = new ReceiptFormat({
      name,
      config,
      isActive: true
    });

    await receiptFormat.save();

    return NextResponse.json({
      message: 'สร้างฟอร์แมทใบเสร็จสำเร็จ',
      format: {
        id: receiptFormat._id,
        name: receiptFormat.name,
        config: receiptFormat.config
      }
    });

  } catch (error) {
    console.error('Create receipt format error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างฟอร์แมทใบเสร็จ' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'ไม่มีสิทธิ์เข้าถึง' },
        { status: 403 }
      );
    }

    const formats = await ReceiptFormat.find({ isActive: true })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      formats: formats.map(format => ({
        id: format._id,
        name: format.name,
        config: format.config,
        createdAt: format.createdAt
      }))
    });

  } catch (error) {
    console.error('Get receipt formats error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลฟอร์แมทใบเสร็จ' },
      { status: 500 }
    );
  }
}
