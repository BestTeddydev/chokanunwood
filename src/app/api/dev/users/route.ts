import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { User } from '@/models/User';
import { hashPassword } from '@/lib/auth';

// POST - สร้างยูสเซอร์แอดมินใหม่ (สำหรับนักพัฒนาเท่านั้น)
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

    // ตรวจสอบว่ามีผู้ใช้อยู่แล้วหรือไม่
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'อีเมลนี้ถูกใช้งานแล้ว' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    
    const user = new User({
      email,
      password: hashedPassword,
      name,
      role: 'admin' // สร้างเป็นแอดมินเท่านั้น
    });

    await user.save();

    return NextResponse.json({
      message: 'สร้างยูสเซอร์แอดมินสำเร็จ',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างยูสเซอร์' },
      { status: 500 }
    );
  }
}

// GET - ดูรายการยูสเซอร์ทั้งหมด (สำหรับนักพัฒนาเท่านั้น)
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const users = await User.find({}, { password: 0 }); // ไม่ส่งรหัสผ่าน

    return NextResponse.json({
      users: users.map(user => ({
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      }))
    });

  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลยูสเซอร์' },
      { status: 500 }
    );
  }
}

// DELETE - ลบยูสเซอร์ (สำหรับนักพัฒนาเท่านั้น)
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json(
        { error: 'กรุณาระบุ ID ของยูสเซอร์' },
        { status: 400 }
      );
    }

    const user = await User.findByIdAndDelete(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'ไม่พบยูสเซอร์' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'ลบยูสเซอร์สำเร็จ'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบยูสเซอร์' },
      { status: 500 }
    );
  }
}
