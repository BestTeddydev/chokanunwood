import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { WoodSeller } from '@/models/WoodSeller';

// GET - ค้นหาคนขายไม้ด้วยทะเบียนรถ
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const licensePlate = searchParams.get('licensePlate');
    
    if (!licensePlate) {
      return NextResponse.json(
        { error: 'กรุณาระบุทะเบียนรถ' },
        { status: 400 }
      );
    }
    
    const seller = await WoodSeller.findOne({ 
      licensePlate: licensePlate.toUpperCase(),
      isActive: true 
    });
    
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลคนขายไม้สำหรับทะเบียนรถนี้' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ seller });
  } catch (error) {
    console.error('Error searching wood seller:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการค้นหาข้อมูล' },
      { status: 500 }
    );
  }
}

// POST - สร้างคนขายไม้ใหม่
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { name, idCard, licensePlate, phone, address } = body;
    
    // ตรวจสอบข้อมูลที่จำเป็น
    if (!name || !idCard || !licensePlate) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลที่จำเป็น (ชื่อ, รหัสบัตรประชาชน, ทะเบียนรถ)' },
        { status: 400 }
      );
    }
    
    // ตรวจสอบว่าทะเบียนรถหรือรหัสบัตรประชาชนซ้ำหรือไม่
    const existingSeller = await WoodSeller.findOne({
      $or: [
        { licensePlate: licensePlate.toUpperCase() },
        { idCard: idCard }
      ]
    });
    
    if (existingSeller) {
      return NextResponse.json(
        { error: 'ทะเบียนรถหรือรหัสบัตรประชาชนนี้มีอยู่ในระบบแล้ว' },
        { status: 409 }
      );
    }
    
    // สร้างคนขายไม้ใหม่
    const newSeller = new WoodSeller({
      name,
      idCard,
      licensePlate: licensePlate.toUpperCase(),
      phone,
      address,
      isActive: true
    });
    
    await newSeller.save();
    
    return NextResponse.json({ 
      message: 'สร้างข้อมูลคนขายไม้สำเร็จ',
      seller: newSeller 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating wood seller:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างข้อมูล' },
      { status: 500 }
    );
  }
}
