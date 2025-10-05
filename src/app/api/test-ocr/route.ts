import { NextRequest, NextResponse } from 'next/server';

// Mock OCR function สำหรับทดสอบ
export async function POST(request: NextRequest) {
  try {
    const { imagePath } = await request.json();

    if (!imagePath) {
      return NextResponse.json(
        { error: 'กรุณาระบุเส้นทางรูปภาพ' },
        { status: 400 }
      );
    }

    // Mock OCR result สำหรับทดสอบ
    const mockOCRResult = {
      text: `ใบเสร็จรับเงิน
เลขที่: RCP-2024-001
วันที่: 15/12/2024
เวลา: 14:30

รายการสินค้า:
ไม้สน 2x 150.00 = 300.00
ไม้ยางพารา 1x 200.00 = 200.00
ไม้เต็ง 3x 100.00 = 300.00

รวมสินค้า: 800.00
ภาษีมูลค่าเพิ่ม (7%): 56.00
รวมทั้งสิ้น: 856.00

วิธีการชำระเงิน: เงินสด
ขอบคุณที่ใช้บริการ`,
      confidence: 85.5,
      words: [
        { text: 'ใบเสร็จรับเงิน', confidence: 90, bbox: { x0: 10, y0: 10, x1: 200, y1: 30 } },
        { text: 'เลขที่:', confidence: 88, bbox: { x0: 10, y0: 40, x1: 80, y1: 60 } },
        { text: 'RCP-2024-001', confidence: 92, bbox: { x0: 90, y0: 40, x1: 200, y1: 60 } },
        { text: 'วันที่:', confidence: 85, bbox: { x0: 10, y0: 70, x1: 60, y1: 90 } },
        { text: '15/12/2024', confidence: 90, bbox: { x0: 70, y0: 70, x1: 150, y1: 90 } }
      ],
      lines: [
        { text: 'ใบเสร็จรับเงิน', confidence: 90, bbox: { x0: 10, y0: 10, x1: 200, y1: 30 } },
        { text: 'เลขที่: RCP-2024-001', confidence: 88, bbox: { x0: 10, y0: 40, x1: 200, y1: 60 } },
        { text: 'วันที่: 15/12/2024', confidence: 85, bbox: { x0: 10, y0: 70, x1: 150, y1: 90 } }
      ]
    };

    // Mock parsed data
    const mockParsedData = {
      receiptNumber: 'RCP-2024-001',
      date: '15/12/2024',
      items: [
        { name: 'ไม้สน', quantity: 2, price: 150.00, total: 300.00 },
        { name: 'ไม้ยางพารา', quantity: 1, price: 200.00, total: 200.00 },
        { name: 'ไม้เต็ง', quantity: 3, price: 100.00, total: 300.00 }
      ],
      subtotal: 800.00,
      tax: 56.00,
      total: 856.00,
      paymentMethod: 'เงินสด',
      confidence: 85.5
    };

    // Mock validation result
    const mockValidationResult = {
      isValid: true,
      score: 88.5,
      issues: []
    };

    return NextResponse.json({
      success: true,
      data: {
        ocrResult: {
          text: mockOCRResult.text,
          confidence: mockOCRResult.confidence,
          wordCount: mockOCRResult.words.length,
          lineCount: mockOCRResult.lines.length
        },
        parsedData: mockParsedData,
        validationResult: mockValidationResult,
        imagePath: imagePath
      }
    });

  } catch (error) {
    console.error('Mock OCR test error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'เกิดข้อผิดพลาดในการประมวลผล OCR',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}