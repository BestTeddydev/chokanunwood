import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Receipt } from '@/models/Receipt';
import { Seller } from '@/models/Seller';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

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

    const formData = await request.formData();
    const image = formData.get('image') as File;
    const parsedDataString = formData.get('parsedData') as string;

    if (!image || !parsedDataString) {
      return NextResponse.json(
        { error: 'กรุณาอัปโหลดรูปภาพและข้อมูลที่ตรวจสอบแล้ว' },
        { status: 400 }
      );
    }

    // หาข้อมูลผู้ขาย
    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    // แปลงข้อมูลที่ส่งมา
    const parsedData = JSON.parse(parsedDataString);

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!parsedData.receiptNumber || !parsedData.totalAmount) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ครบถ้วน กรุณาตรวจสอบเลขที่ใบชั่งน้ำหนักและยอดรวม' },
        { status: 400 }
      );
    }

    // สร้างโฟลเดอร์ uploads ถ้าไม่มี
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      // โฟลเดอร์มีอยู่แล้ว
    }

    // บันทึกไฟล์รูปภาพ
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const timestamp = Date.now();
    const filename = `receipt_${timestamp}_${image.name}`;
    const filepath = join(uploadsDir, filename);
    
    await writeFile(filepath, buffer);

    // แปลงไฟล์เป็น base64 สำหรับเก็บในฐานข้อมูล
    const base64Image = buffer.toString('base64');
    const imageDataUrl = `data:${image.type};base64,${base64Image}`;

    // สร้างใบเสร็จใหม่
    const receipt = new Receipt({
      sellerId: seller._id,
      receiptNumber: parsedData.receiptNumber,
      receiptImage: imageDataUrl,
      imagePath: filepath, // เก็บ path ของไฟล์จริง
      extractedText: '', // จะถูกอัปเดตในขั้นตอน OCR
      parsedData: parsedData,
      totalAmount: parsedData.totalAmount,
      date: parsedData.date ? new Date(parsedData.date) : new Date(),
      status: 'pending',
      confidence: parsedData.confidence || 0,
      // ข้อมูลเพิ่มเติม
      companyName: parsedData.companyName,
      licensePlate: parsedData.licensePlate,
      customerName: parsedData.customerName,
      vehicleType: parsedData.vehicleType,
      driverName: parsedData.driverName,
      productName: parsedData.productName,
      location: parsedData.location,
      operator: parsedData.operator,
      paymentMethod: parsedData.paymentMethod,
      pricePerKg: parsedData.pricePerKg,
      grossWeight: parsedData.grossWeight,
      tareWeight: parsedData.tareWeight,
      netWeight: parsedData.netWeight,
      notes: parsedData.notes
    });

    await receipt.save();

    return NextResponse.json({
      success: true,
      message: 'บันทึกใบชั่งน้ำหนักสำเร็จ',
      receipt: {
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        totalAmount: receipt.totalAmount,
        status: receipt.status,
        date: receipt.date,
        confidence: receipt.confidence
      }
    });

  } catch (error) {
    console.error('Save receipt error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'เกิดข้อผิดพลาดในการบันทึกใบชั่งน้ำหนัก',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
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

    const seller = await Seller.findOne({ userId });
    if (!seller) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลผู้ขาย' },
        { status: 404 }
      );
    }

    const receipts = await Receipt.find({ sellerId: seller._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json({
      receipts: receipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        totalAmount: receipt.totalAmount,
        date: receipt.date,
        status: receipt.status,
        adminNotes: receipt.adminNotes
      }))
    });

  } catch (error) {
    console.error('Get receipts error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลใบเสร็จ' },
      { status: 500 }
    );
  }
}

function parseReceiptText(text: string) {
  // ฟังก์ชันพื้นฐานสำหรับการแยกข้อมูลจากข้อความใบเสร็จ
  // ในระบบจริงควรใช้ regex patterns ที่ซับซ้อนกว่า
  
  const lines = text.split('\n');
  const items: any[] = [];
  let total = 0;
  let subtotal = 0;
  let tax = 0;

  // หา total amount
  const totalMatch = text.match(/(?:total|รวม|ยอดรวม)[\s:]*(\d+(?:\.\d{2})?)/i);
  if (totalMatch) {
    total = parseFloat(totalMatch[1]);
  }

  // หา subtotal
  const subtotalMatch = text.match(/(?:subtotal|ยอดรวมก่อนภาษี)[\s:]*(\d+(?:\.\d{2})?)/i);
  if (subtotalMatch) {
    subtotal = parseFloat(subtotalMatch[1]);
  }

  // หา tax
  const taxMatch = text.match(/(?:tax|vat|ภาษี)[\s:]*(\d+(?:\.\d{2})?)/i);
  if (taxMatch) {
    tax = parseFloat(taxMatch[1]);
  }

  // หา items (แบบง่าย)
  lines.forEach(line => {
    const itemMatch = line.match(/(.+?)\s+(\d+)\s+(\d+(?:\.\d{2})?)\s+(\d+(?:\.\d{2})?)/);
    if (itemMatch) {
      items.push({
        name: itemMatch[1].trim(),
        quantity: parseInt(itemMatch[2]),
        price: parseFloat(itemMatch[3]),
        total: parseFloat(itemMatch[4])
      });
    }
  });

  return {
    items,
    subtotal: subtotal || total - tax,
    tax,
    total: total || 0
  };
}
