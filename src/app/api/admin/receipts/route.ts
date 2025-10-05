import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Receipt } from '@/models/Receipt';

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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const receipts = await Receipt.find({ status })
      .populate('sellerId', 'businessName vehicles')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Receipt.countDocuments({ status });

    return NextResponse.json({
      receipts: receipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        sellerName: receipt.sellerId?.businessName,
        totalAmount: receipt.totalAmount,
        date: receipt.date,
        status: receipt.status,
        adminNotes: receipt.adminNotes,
        extractedText: receipt.extractedText,
        parsedData: receipt.parsedData,
        receiptImage: receipt.receiptImage
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get receipts for admin error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลใบเสร็จ' },
      { status: 500 }
    );
  }
}
