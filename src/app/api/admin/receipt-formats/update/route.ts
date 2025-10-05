import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { ReceiptFormat } from '@/models/ReceiptFormat';

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'ไม่มีสิทธิ์เข้าถึง' },
        { status: 403 }
      );
    }

    const { formatId, name, config, isActive } = await request.json();

    if (!formatId) {
      return NextResponse.json(
        { error: 'กรุณาระบุ ID ของฟอร์แมท' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (config !== undefined) updateData.config = config;
    if (isActive !== undefined) updateData.isActive = isActive;

    const format = await ReceiptFormat.findByIdAndUpdate(
      formatId,
      updateData,
      { new: true }
    );

    if (!format) {
      return NextResponse.json(
        { error: 'ไม่พบฟอร์แมทใบเสร็จ' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'อัพเดตฟอร์แมทใบเสร็จสำเร็จ',
      format: {
        id: format._id,
        name: format.name,
        config: format.config,
        isActive: format.isActive
      }
    });

  } catch (error) {
    console.error('Update receipt format error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัพเดตฟอร์แมทใบเสร็จ' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'ไม่มีสิทธิ์เข้าถึง' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const formatId = searchParams.get('id');

    if (!formatId) {
      return NextResponse.json(
        { error: 'กรุณาระบุ ID ของฟอร์แมท' },
        { status: 400 }
      );
    }

    const format = await ReceiptFormat.findByIdAndUpdate(
      formatId,
      { isActive: false },
      { new: true }
    );

    if (!format) {
      return NextResponse.json(
        { error: 'ไม่พบฟอร์แมทใบเสร็จ' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'ลบฟอร์แมทใบเสร็จสำเร็จ'
    });

  } catch (error) {
    console.error('Delete receipt format error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบฟอร์แมทใบเสร็จ' },
      { status: 500 }
    );
  }
}
