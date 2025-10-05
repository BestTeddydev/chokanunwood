import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { User } from '@/models/User';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลให้ครบถ้วน' },
        { status: 400 }
      );
    }

    // ตรวจสอบว่ามีแอดมินอยู่แล้วหรือไม่
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return NextResponse.json(
        { error: 'แอดมินมีอยู่แล้วในระบบ', admin: { email: existingAdmin.email, name: existingAdmin.name } },
        { status: 400 }
      );
    }

    // ตรวจสอบว่าอีเมลถูกใช้งานแล้วหรือไม่
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'อีเมลนี้ถูกใช้งานแล้ว' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    
    const adminUser = new User({
      email,
      password: hashedPassword,
      name,
      role: 'admin',
      phone: '081-234-5678',
      address: '123 ถนนตัวอย่าง กรุงเทพฯ 10100'
    });

    await adminUser.save();

    return NextResponse.json({
      message: 'สร้างแอดมินคนแรกสำเร็จ!',
      admin: {
        id: adminUser._id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
      }
    });

  } catch (error) {
    console.error('Create admin error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างแอดมิน' },
      { status: 500 }
    );
  }
}
