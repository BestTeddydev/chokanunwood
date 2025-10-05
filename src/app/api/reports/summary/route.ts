import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Receipt } from '@/models/Receipt';
import { Seller } from '@/models/Seller';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sellerId = searchParams.get('sellerId');

    // สร้าง query conditions
    const queryConditions: any = { status: 'approved' };
    
    if (startDate && endDate) {
      queryConditions.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // ถ้าเป็น seller ให้ดูเฉพาะของตัวเอง
    if (userRole === 'seller') {
      const seller = await Seller.findOne({ userId });
      if (!seller) {
        return NextResponse.json(
          { error: 'ไม่พบข้อมูลผู้ขาย' },
          { status: 404 }
        );
      }
      queryConditions.sellerId = seller._id;
    } else if (userRole === 'admin' && sellerId) {
      // ถ้าเป็น admin และระบุ sellerId ให้ดูเฉพาะของ seller นั้น
      queryConditions.sellerId = sellerId;
    }

    const receipts = await Receipt.find(queryConditions)
      .populate('sellerId', 'businessName')
      .sort({ date: -1 });

    // คำนวณสถิติ
    const totalReceipts = receipts.length;
    const totalAmount = receipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0);
    const totalTax = receipts.reduce((sum, receipt) => sum + receipt.parsedData.tax, 0);
    const totalSubtotal = receipts.reduce((sum, receipt) => sum + receipt.parsedData.subtotal, 0);

    // สถิติรายเดือน
    const monthlyStats = receipts.reduce((acc: any, receipt) => {
      const month = receipt.date.toISOString().substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = {
          month,
          receipts: 0,
          totalAmount: 0,
          totalTax: 0,
          totalSubtotal: 0
        };
      }
      acc[month].receipts += 1;
      acc[month].totalAmount += receipt.totalAmount;
      acc[month].totalTax += receipt.parsedData.tax;
      acc[month].totalSubtotal += receipt.parsedData.subtotal;
      return acc;
    }, {});

    // สถิติรายวัน (30 วันล่าสุด)
    const dailyStats = receipts.reduce((acc: any, receipt) => {
      const day = receipt.date.toISOString().substring(0, 10); // YYYY-MM-DD
      if (!acc[day]) {
        acc[day] = {
          day,
          receipts: 0,
          totalAmount: 0
        };
      }
      acc[day].receipts += 1;
      acc[day].totalAmount += receipt.totalAmount;
      return acc;
    }, {});

    // สถิติราย seller (สำหรับ admin)
    const sellerStats = receipts.reduce((acc: any, receipt) => {
      const sellerId = receipt.sellerId._id.toString();
      const sellerName = receipt.sellerId.businessName;
      
      if (!acc[sellerId]) {
        acc[sellerId] = {
          sellerId,
          sellerName,
          receipts: 0,
          totalAmount: 0
        };
      }
      acc[sellerId].receipts += 1;
      acc[sellerId].totalAmount += receipt.totalAmount;
      return acc;
    }, {});

    return NextResponse.json({
      summary: {
        totalReceipts,
        totalAmount,
        totalTax,
        totalSubtotal,
        averageReceiptAmount: totalReceipts > 0 ? totalAmount / totalReceipts : 0
      },
      monthlyStats: Object.values(monthlyStats).sort((a: any, b: any) => b.month.localeCompare(a.month)),
      dailyStats: Object.values(dailyStats).sort((a: any, b: any) => b.day.localeCompare(a.day)).slice(0, 30),
      sellerStats: userRole === 'admin' ? Object.values(sellerStats) : undefined,
      receipts: receipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        sellerName: receipt.sellerId?.businessName,
        totalAmount: receipt.totalAmount,
        tax: receipt.parsedData.tax,
        subtotal: receipt.parsedData.subtotal,
        date: receipt.date,
        items: receipt.parsedData.items
      }))
    });

  } catch (error) {
    console.error('Get summary report error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลรายงานสรุป' },
      { status: 500 }
    );
  }
}
