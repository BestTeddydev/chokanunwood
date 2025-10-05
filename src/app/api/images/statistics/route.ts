import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { ImageAnalysis } from '@/models/ImageAnalysis';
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
    const queryConditions: any = { status: 'completed' };
    
    if (startDate && endDate) {
      queryConditions.createdAt = {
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

    const imageAnalyses = await ImageAnalysis.find(queryConditions)
      .populate('sellerId', 'businessName')
      .sort({ createdAt: -1 });

    // คำนวณสถิติพื้นฐาน
    const totalImages = imageAnalyses.length;
    const totalProcessingTime = imageAnalyses.reduce((sum, analysis) => sum + analysis.processingTime, 0);
    const averageProcessingTime = totalImages > 0 ? totalProcessingTime / totalImages : 0;

    // สถิติความถูกต้อง
    const validationStats = imageAnalyses.reduce((stats, analysis) => {
      const score = analysis.validationResult?.score || 0;
      if (score >= 90) stats.excellent++;
      else if (score >= 70) stats.good++;
      else if (score >= 50) stats.fair++;
      else stats.poor++;
      return stats;
    }, { excellent: 0, good: 0, fair: 0, poor: 0 });

    // สถิติรายเดือน
    const monthlyStats = imageAnalyses.reduce((acc: any, analysis) => {
      const month = analysis.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = {
          month,
          images: 0,
          totalAmount: 0,
          totalTax: 0,
          totalSubtotal: 0,
          averageConfidence: 0,
          totalProcessingTime: 0
        };
      }
      acc[month].images += 1;
      acc[month].totalAmount += analysis.parsedData?.total || 0;
      acc[month].totalTax += analysis.parsedData?.tax || 0;
      acc[month].totalSubtotal += analysis.parsedData?.subtotal || 0;
      acc[month].averageConfidence += analysis.parsedData?.confidence || 0;
      acc[month].totalProcessingTime += analysis.processingTime;
      return acc;
    }, {});

    // คำนวณค่าเฉลี่ย
    Object.values(monthlyStats).forEach((month: any) => {
      if (month.images > 0) {
        month.averageConfidence = month.averageConfidence / month.images;
        month.averageProcessingTime = month.totalProcessingTime / month.images;
      }
    });

    // สถิติราย seller (สำหรับ admin)
    const sellerStats = imageAnalyses.reduce((acc: any, analysis) => {
      const sellerId = analysis.sellerId._id.toString();
      const sellerName = analysis.sellerId.businessName;
      
      if (!acc[sellerId]) {
        acc[sellerId] = {
          sellerId,
          sellerName,
          images: 0,
          totalAmount: 0,
          averageConfidence: 0,
          averageProcessingTime: 0,
          totalProcessingTime: 0
        };
      }
      acc[sellerId].images += 1;
      acc[sellerId].totalAmount += analysis.parsedData?.total || 0;
      acc[sellerId].averageConfidence += analysis.parsedData?.confidence || 0;
      acc[sellerId].totalProcessingTime += analysis.processingTime;
      return acc;
    }, {});

    // คำนวณค่าเฉลี่ยสำหรับ seller stats
    Object.values(sellerStats).forEach((seller: any) => {
      if (seller.images > 0) {
        seller.averageConfidence = seller.averageConfidence / seller.images;
        seller.averageProcessingTime = seller.totalProcessingTime / seller.images;
      }
    });

    // สถิติรายวัน (30 วันล่าสุด)
    const dailyStats = imageAnalyses.reduce((acc: any, analysis) => {
      const day = analysis.createdAt.toISOString().substring(0, 10); // YYYY-MM-DD
      if (!acc[day]) {
        acc[day] = {
          day,
          images: 0,
          totalAmount: 0,
          averageConfidence: 0,
          totalProcessingTime: 0
        };
      }
      acc[day].images += 1;
      acc[day].totalAmount += analysis.parsedData?.total || 0;
      acc[day].averageConfidence += analysis.parsedData?.confidence || 0;
      acc[day].totalProcessingTime += analysis.processingTime;
      return acc;
    }, {});

    // คำนวณค่าเฉลี่ยสำหรับ daily stats
    Object.values(dailyStats).forEach((day: any) => {
      if (day.images > 0) {
        day.averageConfidence = day.averageConfidence / day.images;
        day.averageProcessingTime = day.totalProcessingTime / day.images;
      }
    });

    // สถิติการประมวลผล OCR
    const ocrStats = imageAnalyses.reduce((stats, analysis) => {
      const confidence = analysis.parsedData?.confidence || 0;
      if (confidence >= 80) stats.highConfidence++;
      else if (confidence >= 60) stats.mediumConfidence++;
      else stats.lowConfidence++;
      
      stats.totalConfidence += confidence;
      return stats;
    }, { highConfidence: 0, mediumConfidence: 0, lowConfidence: 0, totalConfidence: 0 });

    ocrStats.averageConfidence = totalImages > 0 ? ocrStats.totalConfidence / totalImages : 0;

    return NextResponse.json({
      summary: {
        totalImages,
        totalProcessingTime,
        averageProcessingTime,
        validationStats,
        ocrStats
      },
      monthlyStats: Object.values(monthlyStats).sort((a: any, b: any) => b.month.localeCompare(a.month)),
      dailyStats: Object.values(dailyStats).sort((a: any, b: any) => b.day.localeCompare(a.day)).slice(0, 30),
      sellerStats: userRole === 'admin' ? Object.values(sellerStats) : undefined,
      recentImages: imageAnalyses.slice(0, 10).map(analysis => ({
        id: analysis._id,
        imagePath: analysis.imagePath,
        thumbnailPath: analysis.thumbnailPath,
        originalFileName: analysis.originalFileName,
        parsedData: analysis.parsedData,
        validationResult: analysis.validationResult,
        status: analysis.status,
        processingTime: analysis.processingTime,
        createdAt: analysis.createdAt,
        sellerName: analysis.sellerId?.businessName
      }))
    });

  } catch (error) {
    console.error('Get image statistics error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ' },
      { status: 500 }
    );
  }
}
