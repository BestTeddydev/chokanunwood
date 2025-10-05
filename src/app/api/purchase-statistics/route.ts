import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { WoodPurchase } from '@/models/WoodPurchase';
// Import WoodSeller เพื่อให้ Mongoose รู้จัก schema
import '@/models/WoodSeller';

// GET - ดึงสถิติการซื้อไม้
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const groupBy = searchParams.get('groupBy') || 'day'; // day, week, month
    
    // สร้าง query สำหรับช่วงวันที่
    const dateQuery: any = {};
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) {
        dateQuery.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        dateQuery.createdAt.$lte = new Date(endDate);
      }
    }
    
    // ดึงข้อมูลการซื้อไม้
    const purchases = await WoodPurchase.find(dateQuery)
      .populate('sellerId', 'name licensePlate idCard')
      .sort({ createdAt: -1 });
    
    // คำนวณสถิติ
    const stats = {
      totalPurchases: purchases.length,
      totalAmount: purchases.reduce((sum, p) => sum + (p.balance || 0), 0),
      totalWeight: purchases.reduce((sum, p) => sum + (p.netWeight || 0), 0),
      averageAmount: 0,
      averageWeight: 0,
      topSellers: [] as any[],
      productTypeStats: [] as any[],
      dailyStats: [] as any[],
      monthlyStats: [] as any[],
      recentPurchases: purchases.slice(0, 10)
    };
    
    // คำนวณค่าเฉลี่ย
    if (stats.totalPurchases > 0) {
      stats.averageAmount = stats.totalAmount / stats.totalPurchases;
      stats.averageWeight = stats.totalWeight / stats.totalPurchases;
    }
    
    // สถิติผู้ขาย
    const sellerStats = new Map();
    purchases.forEach(purchase => {
      const sellerId = purchase.sellerId._id.toString();
      const sellerName = purchase.sellerId.name;
      const licensePlate = purchase.sellerId.licensePlate;
      
      if (!sellerStats.has(sellerId)) {
        sellerStats.set(sellerId, {
          sellerId,
          sellerName,
          licensePlate,
          totalPurchases: 0,
          totalAmount: 0,
          totalWeight: 0
        });
      }
      
      const seller = sellerStats.get(sellerId);
      seller.totalPurchases++;
      seller.totalAmount += purchase.balance || 0;
      seller.totalWeight += purchase.netWeight || 0;
    });
    
    stats.topSellers = Array.from(sellerStats.values())
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);
    
    // สถิติประเภทสินค้า
    const productTypeStats = new Map();
    purchases.forEach(purchase => {
      const productType = purchase.productType || 'ไม่ระบุ';
      if (!productTypeStats.has(productType)) {
        productTypeStats.set(productType, {
          productType,
          totalPurchases: 0,
          totalAmount: 0,
          totalWeight: 0
        });
      }
      
      const product = productTypeStats.get(productType);
      product.totalPurchases++;
      product.totalAmount += purchase.balance || 0;
      product.totalWeight += purchase.netWeight || 0;
    });
    
    stats.productTypeStats = Array.from(productTypeStats.values())
      .sort((a, b) => b.totalAmount - a.totalAmount);
    
    // สถิติรายวัน
    const dailyStats = new Map();
    purchases.forEach(purchase => {
      const date = purchase.createdAt.toISOString().split('T')[0];
      if (!dailyStats.has(date)) {
        dailyStats.set(date, {
          date,
          purchases: 0,
          amount: 0,
          weight: 0
        });
      }
      
      const day = dailyStats.get(date);
      day.purchases++;
      day.amount += purchase.balance || 0;
      day.weight += purchase.netWeight || 0;
    });
    
    stats.dailyStats = Array.from(dailyStats.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30); // 30 วันล่าสุด
    
    // สถิติรายเดือน
    const monthlyStats = new Map();
    purchases.forEach(purchase => {
      const month = purchase.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyStats.has(month)) {
        monthlyStats.set(month, {
          month,
          purchases: 0,
          amount: 0,
          weight: 0
        });
      }
      
      const monthData = monthlyStats.get(month);
      monthData.purchases++;
      monthData.amount += purchase.balance || 0;
      monthData.weight += purchase.netWeight || 0;
    });
    
    stats.monthlyStats = Array.from(monthlyStats.values())
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12); // 12 เดือนล่าสุด
    
    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Error fetching purchase statistics:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ' },
      { status: 500 }
    );
  }
}
