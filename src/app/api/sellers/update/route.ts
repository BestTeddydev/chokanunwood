import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Seller } from '@/models/Seller';

export async function PUT(request: NextRequest) {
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

    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    // อัพเดตข้อมูล
    if (businessName) seller.businessName = businessName;
    if (businessLicense !== undefined) seller.businessLicense = businessLicense;
    if (taxId !== undefined) seller.taxId = taxId;
    if (vehicles) seller.vehicles = vehicles;

    await seller.save();

    return NextResponse.json({
      message: 'อัพเดตข้อมูลผู้ขายสำเร็จ',
      seller: {
        id: seller._id,
        businessName: seller.businessName,
        businessLicense: seller.businessLicense,
        taxId: seller.taxId,
        vehicles: seller.vehicles
      }
    });

  } catch (error) {
    console.error('Update seller error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัพเดตข้อมูลผู้ขาย' },
      { status: 500 }
    );
  }
}
