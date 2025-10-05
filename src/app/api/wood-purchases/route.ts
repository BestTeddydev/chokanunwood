import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { WoodPurchase } from '@/models/WoodPurchase';
import { WoodSeller } from '@/models/WoodSeller';

// GET - ดึงรายการซื้อไม้
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sellerId = searchParams.get('sellerId');
    const licensePlate = searchParams.get('licensePlate');
    
    const query: any = {};
    if (sellerId) {
      query.sellerId = sellerId;
    }
    
    // ค้นหาด้วยทะเบียนรถ
    if (licensePlate) {
      const sellers = await WoodSeller.find({ 
        licensePlate: { $regex: licensePlate, $options: 'i' },
        isActive: true 
      });
      const sellerIds = sellers.map(seller => seller._id);
      query.sellerId = { $in: sellerIds };
    }
    
    const purchases = await WoodPurchase.find(query)
      .populate('sellerId', 'name licensePlate idCard phone address')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await WoodPurchase.countDocuments(query);
    
    return NextResponse.json({
      purchases,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching wood purchases:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' },
      { status: 500 }
    );
  }
}

// POST - สร้างการซื้อไม้ใหม่
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const {
      sellerId,
      timeIn,
      timeOut,
      receiptNumber,
      weightIn,
      weightOut,
      netWeight,
      deductWeight,
      price,
      deductMoney,
      balance,
      productType,
      notes
    } = body;
    
    // ตรวจสอบข้อมูลที่จำเป็น
    if (!sellerId || !timeIn || !timeOut || !receiptNumber || 
        !weightIn || !weightOut || !netWeight || 
        !price || !balance || !productType) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด' },
        { status: 400 }
      );
    }
    
    // ตรวจสอบประเภทสินค้า
    const validProductTypes = ['ไม้ฟืนเบญ', 'ไม้เมตรเบญ', 'ไม้ฟืนยูคา', 'ไม้เมตรยูตา', 'ไม้เข็ม'];
    if (!validProductTypes.includes(productType)) {
      return NextResponse.json(
        { error: 'ประเภทสินค้าไม่ถูกต้อง' },
        { status: 400 }
      );
    }
    
    // ตรวจสอบว่าคนขายไม้มีอยู่จริง
    const seller = await WoodSeller.findById(sellerId);
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลคนขายไม้' },
        { status: 404 }
      );
    }
    
    // ตรวจสอบว่าเลขที่ใบเสร็จซ้ำหรือไม่
    const existingPurchase = await WoodPurchase.findOne({ receiptNumber });
    if (existingPurchase) {
      return NextResponse.json(
        { error: 'เลขที่ใบเสร็จนี้มีอยู่ในระบบแล้ว' },
        { status: 409 }
      );
    }
    
    // สร้างการซื้อไม้ใหม่
    const newPurchase = new WoodPurchase({
      sellerId,
      timeIn: new Date(timeIn),
      timeOut: new Date(timeOut),
      receiptNumber,
      weightIn: parseFloat(weightIn),
      weightOut: parseFloat(weightOut),
      netWeight: parseFloat(netWeight),
      deductWeight: parseFloat(deductWeight || 0),
      price: parseFloat(price),
      deductMoney: parseFloat(deductMoney || 0),
      balance: parseFloat(balance),
      productType,
      notes,
      status: 'completed'
    });
    
    await newPurchase.save();
    
    // Populate seller data for response
    await newPurchase.populate('sellerId', 'name licensePlate idCard');
    
    return NextResponse.json({ 
      message: 'บันทึกข้อมูลการซื้อไม้สำเร็จ',
      purchase: newPurchase 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating wood purchase:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' },
      { status: 500 }
    );
  }
}
