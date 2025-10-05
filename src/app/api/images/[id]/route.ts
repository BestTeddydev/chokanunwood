import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { ImageAnalysis } from '@/models/ImageAnalysis';
import { Seller } from '@/models/Seller';
import { deleteFile } from '@/lib/upload';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    const imageAnalysis = await ImageAnalysis.findOne({
      _id: params.id,
      sellerId: seller._id
    });

    if (!imageAnalysis) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลรูปภาพ' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        id: imageAnalysis._id,
        imagePath: imageAnalysis.imagePath,
        thumbnailPath: imageAnalysis.thumbnailPath,
        originalFileName: imageAnalysis.originalFileName,
        fileSize: imageAnalysis.fileSize,
        mimeType: imageAnalysis.mimeType,
        ocrResult: imageAnalysis.ocrResult,
        parsedData: imageAnalysis.parsedData,
        validationResult: imageAnalysis.validationResult,
        status: imageAnalysis.status,
        processingTime: imageAnalysis.processingTime,
        createdAt: imageAnalysis.createdAt,
        updatedAt: imageAnalysis.updatedAt
      }
    });

  } catch (error) {
    console.error('Get image error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    const { parsedData, status } = await request.json();

    const imageAnalysis = await ImageAnalysis.findOneAndUpdate(
      {
        _id: params.id,
        sellerId: seller._id
      },
      {
        parsedData: parsedData || undefined,
        status: status || undefined
      },
      { new: true }
    );

    if (!imageAnalysis) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลรูปภาพ' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'อัพเดตข้อมูลสำเร็จ',
      data: {
        id: imageAnalysis._id,
        parsedData: imageAnalysis.parsedData,
        status: imageAnalysis.status
      }
    });

  } catch (error) {
    console.error('Update image error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัพเดตข้อมูล' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ใช้' },
        { status: 401 }
      );
    }

    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    const imageAnalysis = await ImageAnalysis.findOne({
      _id: params.id,
      sellerId: seller._id
    });

    if (!imageAnalysis) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลรูปภาพ' },
        { status: 404 }
      );
    }

    // ลบไฟล์รูปภาพ
    const imagePath = path.join(process.cwd(), 'public', imageAnalysis.imagePath);
    const thumbnailPath = path.join(process.cwd(), 'public', imageAnalysis.thumbnailPath);

    deleteFile(imagePath);
    deleteFile(thumbnailPath);

    // ลบข้อมูลจากฐานข้อมูล
    await ImageAnalysis.findByIdAndDelete(params.id);

    return NextResponse.json({
      message: 'ลบรูปภาพสำเร็จ'
    });

  } catch (error) {
    console.error('Delete image error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบรูปภาพ' },
      { status: 500 }
    );
  }
}
