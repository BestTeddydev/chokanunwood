import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Seller } from '@/models/Seller';
import { User } from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const { businessName, businessLicense, taxId, vehicles } = await request.json();

    if (!businessName || !vehicles || vehicles.length === 0) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลให้ครบถ้วน' },
        { status: 400 }
      );
    }

    // ตรวจสอบว่าผู้ใช้มีข้อมูลผู้ขายอยู่แล้วหรือไม่
    const existingSeller = await Seller.findOne({ userId });
    if (existingSeller) {
      return NextResponse.json(
        { error: 'คุณได้ลงทะเบียนเป็นผู้ขายแล้ว' },
        { status: 400 }
      );
    }

    const seller = new Seller({
      userId,
      businessName,
      businessLicense,
      taxId,
      vehicles
    });

    await seller.save();

    // อัพเดต role ของ user เป็น seller
    await User.findByIdAndUpdate(userId, { role: 'seller' });

    return NextResponse.json({
      message: 'ลงทะเบียนผู้ขายสำเร็จ',
      seller: {
        id: seller._id,
        businessName: seller.businessName,
        vehicles: seller.vehicles
      }
    });

  } catch (error) {
    console.error('Seller registration error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลงทะเบียนผู้ขาย' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const seller = await Seller.findOne({ userId }).populate('userId', 'name email phone address');
    
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      seller: {
        id: seller._id,
        businessName: seller.businessName,
        businessLicense: seller.businessLicense,
        taxId: seller.taxId,
        vehicles: seller.vehicles,
        isActive: seller.isActive,
        user: seller.userId
      }
    });

  } catch (error) {
    console.error('Get seller error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ขาย' },
      { status: 500 }
    );
  }
}
