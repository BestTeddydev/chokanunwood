import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { ImageAnalysis } from '@/models/ImageAnalysis';

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const { id, status, parsedData } = await request.json();
    
    if (!id || !status) {
      return NextResponse.json(
        { error: 'กรุณาระบุ ID และสถานะ' },
        { status: 400 }
      );
    }

    // อัพเดทสถานะและข้อมูล
    const updateData: any = { status };
    if (parsedData) {
      updateData.parsedData = parsedData;
    }

    const imageAnalysis = await ImageAnalysis.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!imageAnalysis) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลใบเสร็จ' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'อัพเดทข้อมูลสำเร็จ',
      data: imageAnalysis
    });

  } catch (error) {
    console.error('Update receipt error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัพเดทข้อมูล' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const query: Record<string, any> = {};
    if (status) {
      query.status = status;
    }

    const imageAnalyses = await ImageAnalysis.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await ImageAnalysis.countDocuments(query);

    return NextResponse.json({
      data: imageAnalyses.map(analysis => ({
        id: analysis._id,
        imagePath: analysis.imagePath,
        thumbnailPath: analysis.thumbnailPath,
        originalFileName: analysis.originalFileName,
        parsedData: analysis.parsedData,
        validationResult: analysis.validationResult,
        status: analysis.status,
        createdAt: analysis.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get receipts error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' },
      { status: 500 }
    );
  }
}