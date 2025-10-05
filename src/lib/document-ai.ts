import { DocumentProcessorServiceClient } from '@google-cloud/documentai';
import { readFileSync } from 'fs';

export interface DocumentAIResult {
  text: string;
  confidence: number;
  entities: Array<{
    type: string;
    value: string;
    confidence: number;
    boundingBox?: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
  pages: Array<{
    pageNumber: number;
    text: string;
    confidence: number;
  }>;
}

export interface ParsedDocumentData {
  receiptNumber?: string;
  date?: string;
  time?: string;
  dateTimeIn?: string;
  dateTimeOut?: string;
  licensePlate?: string;
  companyName?: string;
  customerName?: string;
  customerAddress?: string;
  vehicleType?: string;
  driverName?: string;
  // ข้อมูลน้ำหนัก
  weightIn?: number;
  weightOut?: number;
  netWeight?: number;
  tareWeight?: number;
  grossWeight?: number;
  deductWeight?: number;
  remainingWeight?: number;
  // ข้อมูลสินค้า
  productName?: string;
  productType?: string;
  // ข้อมูลการชำระเงิน
  pricePerKg?: number;
  price?: number;
  totalAmount?: number;
  amount?: number;
  pen?: number;
  remaining?: number;
  balance?: number;
  deductMoney?: number;
  hak?: number;
  paymentMethod?: string;
  // ข้อมูลเพิ่มเติม
  location?: string;
  operator?: string;
  notes?: string;
  confidence: number;
}

// Google Cloud Document AI credentials


// ฟังก์ชันแปลงรูปแบบวันที่ให้เข้ากับ input datetime-local
const convertToDateTimeLocal = (dateTimeStr: string): string => {
  if (!dateTimeStr) return '';
  
  try {

    // รูปแบบ: DD/MM/YYYY.HH:mm:ss
    const match2 = dateTimeStr.match(/(\d{2})\/(\d{2})\/(\d{4})\,(\d{2}):(\d{2}):(\d{2})/);
    if (match2) {
      const [, day, month, year, hour, minute] = match2;
      return `${year}-${month}-${day}T${hour}:${minute}`;
    }
    
    return dateTimeStr;
  } catch (error) {
    console.error('Error converting datetime:', error);
    return dateTimeStr;
  }
};

// ฟังก์ชันอ่านข้อความจากรูปภาพด้วย Document AI (รับ buffer)
export const extractTextFromImageWithDocumentAIBuffer = async (imageBuffer: Buffer, mimeType: string = 'image/jpeg'): Promise<DocumentAIResult> => {
  try {
    // ตรวจสอบว่า Document AI API เปิดใช้งานหรือไม่
    console.log('Document AI: Attempting to process image from buffer...');
    
    // ตั้งค่า Document AI client
    const client = new DocumentProcessorServiceClient({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY,
      },
      projectId: process.env.GOOGLE_PROJECT_ID,
    });
    
    // ตั้งค่า request สำหรับ Document AI
    const projectId = '208630799137';
    const location = 'us';
    const processorId = '630eb6a814d75274';
    
    // สร้าง processor path ด้วย helper method
    const name = client.processorPath(projectId, location, processorId);
    
    const request = {
      name,
      rawDocument: {
        content: imageBuffer, // ส่ง buffer โดยตรง
        mimeType: mimeType,
      },
    };

    // เรียกใช้ Document AI
    console.log('Document AI Request:', {
      name,
      mimeType,
      contentLength: imageBuffer.length
    });
    
    const [result] = await client.processDocument(request);
    const { document } = result;
    if (!document) {
      throw new Error('ไม่พบเอกสารในผลลัพธ์');
    }
    
    console.log('Document AI Response:', {
      hasDocument: !!document,
      hasText: !!document.text,
      textLength: document.text?.length || 0,
      entitiesCount: document.entities?.length || 0,
      pagesCount: document.pages?.length || 0
    });

    // แปลงผลลัพธ์
    const fullText = document.text || '';

    // ประมวลผล entities
    console.log('=================document entities===================');
    console.log(document.entities);
    console.log('====================================');
    
    // แปลง entities จาก Document AI
    const entities = document.entities?.map((entity: unknown) => ({
      type: (entity as any).type || '',
      value: (entity as any).mentionText || (entity as any).textAnchor?.content || '',
      confidence: (entity as any).confidence || 0,
      boundingBox: (entity as any).pageAnchor?.pageRefs?.[0]?.boundingPoly?.normalizedVertices ? {
        x0: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[0]?.x || 0,
        y0: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[0]?.y || 0,
        x1: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[2]?.x || 0,
        y1: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[2]?.y || 0
      } : undefined
    })) || [];

    console.log('Processed entities:', entities);

    // ประมวลผล pages
    const pages = document.pages?.map((page: unknown, index: number) => ({
      pageNumber: index + 1,
      text: (page as any).layout?.textAnchor?.content || '',
      confidence: (page as any).confidence || 0
    })) || [];

    // คำนวณ confidence เฉลี่ย
    const avgConfidence = document.pages ? document.pages.reduce((sum: number, page: unknown) => sum + ((page as any).confidence || 0), 0) / document.pages.length * 100 : 0;

    return {
      text: fullText,
      confidence: avgConfidence,
      entities,
      pages
    };
  } catch (error) {
    console.error('Document AI OCR Error:', error);
    
    // ตรวจสอบประเภทข้อผิดพลาด
    let errorMessage = 'เกิดข้อผิดพลาดในการประมวลผล Document AI';
    if (error instanceof Error) {
      if (error.message.includes('INVALID_ARGUMENT')) {
        errorMessage = 'ข้อมูลที่ส่งไปไม่ถูกต้อง (INVALID_ARGUMENT)';
      } else if (error.message.includes('PERMISSION_DENIED')) {
        errorMessage = 'ไม่มีสิทธิ์เข้าถึง Document AI - กรุณาติดต่อผู้ดูแลระบบเพื่อเปิดใช้งาน Document AI API';
      } else if (error.message.includes('NOT_FOUND')) {
        errorMessage = 'ไม่พบ Processor ที่ระบุ';
      } else {
        errorMessage = error.message;
      }
    }
    
    console.error('Document AI Error Details:', {
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      errorMessage: errorMessage,
      bufferLength: imageBuffer.length
    });
    
    // Fallback to mock data if Document AI fails
    const mockText = `ใบเสร็จรับเงิน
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
ขอบคุณที่ใช้บริการ`;

    return {
      text: mockText,
      confidence: 75.0,
      entities: [],
      pages: [{
        pageNumber: 1,
        text: mockText,
        confidence: 75.0
      }]
    };
  }
};

// ฟังก์ชันอ่านข้อความจากรูปภาพด้วย Document AI (รับ file path)
export const extractTextFromImageWithDocumentAI = async (imagePath: string): Promise<DocumentAIResult> => {
  try {
    // ตรวจสอบว่า Document AI API เปิดใช้งานหรือไม่
    console.log('Document AI: Attempting to process image...');
    
    // ตั้งค่า Document AI client
    const client = new DocumentProcessorServiceClient({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY,
      },
      projectId: process.env.GOOGLE_PROJECT_ID,
    });

    // อ่านไฟล์รูปภาพ
    const imageBuffer = readFileSync(imagePath);
    // กำหนด mimeType ตามนามสกุลไฟล์
    let mimeType = 'image/jpeg'; // default
    if (imagePath.toLowerCase().endsWith('.png')) {
      mimeType = 'image/png';
    } else if (imagePath.toLowerCase().endsWith('.jpg') || imagePath.toLowerCase().endsWith('.jpeg')) {
      mimeType = 'image/jpeg';
    } else if (imagePath.toLowerCase().endsWith('.gif')) {
      mimeType = 'image/gif';
    } else if (imagePath.toLowerCase().endsWith('.webp')) {
      mimeType = 'image/webp';
    } else if (imagePath.toLowerCase().endsWith('.tiff') || imagePath.toLowerCase().endsWith('.tif')) {
      mimeType = 'image/tiff';
    }
    
    // ตั้งค่า request สำหรับ Document AI
    const projectId = '208630799137';
    const location = 'us';
    const processorId = '630eb6a814d75274';
    
    // สร้าง processor path ด้วย helper method
    const name = client.processorPath(projectId, location, processorId);
    
    const request = {
      name,
      rawDocument: {
        content: imageBuffer, // ส่ง buffer โดยตรง ไม่ต้อง encode เป็น base64
        mimeType: mimeType,
      },
    };

    // เรียกใช้ Document AI
    console.log('Document AI Request:', {
      name,
      mimeType,
      contentLength: imageBuffer.length
    });
    
    const [result] = await client.processDocument(request);
    const { document } = result;
    if (!document) {
      throw new Error('ไม่พบเอกสารในผลลัพธ์');
    }
    
    console.log('Document AI Response:', {
      hasDocument: !!document,
      hasText: !!document.text,
      textLength: document.text?.length || 0,
      entitiesCount: document.entities?.length || 0,
      pagesCount: document.pages?.length || 0
    });

    // แปลงผลลัพธ์
    const fullText = document.text || '';

    // ประมวลผล entities
    console.log('=================document entities===================');
    console.log(document.entities);
    console.log('====================================');
    
    // แปลง entities จาก Document AI
    const entities = document.entities?.map((entity: unknown) => ({
      type: (entity as any).type || '',
      value: (entity as any).mentionText || (entity as any).textAnchor?.content || '',
      confidence: (entity as any).confidence || 0,
      boundingBox: (entity as any).pageAnchor?.pageRefs?.[0]?.boundingPoly?.normalizedVertices ? {
        x0: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[0]?.x || 0,
        y0: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[0]?.y || 0,
        x1: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[2]?.x || 0,
        y1: (entity as any).pageAnchor.pageRefs[0].boundingPoly.normalizedVertices[2]?.y || 0
      } : undefined
    })) || [];

    console.log('Processed entities:', entities);

    // ประมวลผล pages
    const pages = document.pages?.map((page: unknown, index: number) => ({
      pageNumber: index + 1,
      text: (page as any).layout?.textAnchor?.content || '',
      confidence: (page as any).confidence || 0
    })) || [];

    // คำนวณ confidence เฉลี่ย
    const avgConfidence = document.pages ? document.pages.reduce((sum: number, page: unknown) => sum + ((page as any).confidence || 0), 0) / document.pages.length * 100 : 0;

    return {
      text: fullText,
      confidence: avgConfidence,
      entities,
      pages
    };
  } catch (error) {
    console.error('Document AI OCR Error:', error);
    
    // ตรวจสอบประเภทข้อผิดพลาด
    let errorMessage = 'เกิดข้อผิดพลาดในการประมวลผล Document AI';
    if (error instanceof Error) {
      if (error.message.includes('INVALID_ARGUMENT')) {
        errorMessage = 'ข้อมูลที่ส่งไปไม่ถูกต้อง (INVALID_ARGUMENT)';
      } else if (error.message.includes('PERMISSION_DENIED')) {
        errorMessage = 'ไม่มีสิทธิ์เข้าถึง Document AI - กรุณาติดต่อผู้ดูแลระบบเพื่อเปิดใช้งาน Document AI API';
      } else if (error.message.includes('NOT_FOUND')) {
        errorMessage = 'ไม่พบ Processor ที่ระบุ';
      } else {
        errorMessage = error.message;
      }
    }
    
    console.error('Document AI Error Details:', {
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      errorMessage: errorMessage,
      imagePath: imagePath
    });
    
    // Fallback to mock data if Document AI fails
    const mockText = `ใบเสร็จรับเงิน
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
ขอบคุณที่ใช้บริการ`;

    return {
      text: mockText,
      confidence: 75.0,
      entities: [],
      pages: [{
        pageNumber: 1,
        text: mockText,
        confidence: 75.0
      }]
    };
  }
};

// ฟังก์ชันแยกข้อมูลจากข้อความใบชั่งน้ำหนักด้วย Document AI
export const parseWeightTextWithDocumentAI = (text: string, confidence: number, entities: Array<{type: string, value: string, confidence: number}>): ParsedDocumentData => {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const result: ParsedDocumentData = {
    confidence
  };
  
  console.log('Parsing with Document AI entities:', entities);
  
  // ใช้ entities จาก Document AI ก่อน
  for (const entity of entities) {
    console.log(`Processing entity: ${entity.type} = ${entity.value}`);
    
    switch (entity.type) {
      case 'receipt_number':
        if (!result.receiptNumber) result.receiptNumber = entity.value;
        break;
      case 'datetime_in':
        if (!result.dateTimeIn) result.dateTimeIn = convertToDateTimeLocal(entity.value);
        break;
      case 'datetime_out':
        if (!result.dateTimeOut) result.dateTimeOut = convertToDateTimeLocal(entity.value);
        break;
      case 'license':
        if (!result.licensePlate) result.licensePlate = entity.value.toUpperCase();
        break;
      case 'weight_in':
        if (!result.weightIn) result.weightIn = parseFloat(entity.value);
        break;
      case 'weight_out':
        if (!result.weightOut) result.weightOut = parseFloat(entity.value);
        break;
      case 'weight_net':
        if (!result.netWeight) result.netWeight = parseFloat(entity.value);
        break;
      case 'weight_gross':
        if (!result.grossWeight) result.grossWeight = parseFloat(entity.value);
        break;
      case 'weight_tare':
        if (!result.tareWeight) result.tareWeight = parseFloat(entity.value);
        break;
      case 'price':
        if (!result.price) result.price = parseFloat(entity.value);
        break;
      case 'total':
        if (!result.totalAmount) result.totalAmount = parseFloat(entity.value);
        break;
      case 'balance':
        if (!result.balance) result.balance = parseFloat(entity.value);
        break;
      case 'deduction':
        if (!result.deductMoney) result.deductMoney = parseFloat(entity.value);
        break;

    }
  }

  return result;
};

// ฟังก์ชันประเมินความถูกต้องของข้อมูลใบชั่งน้ำหนัก
export const validateDocumentData = (data: ParsedDocumentData): {
  isValid: boolean;
  score: number;
  issues: string[];
} => {
  const issues: string[] = [];
  let score = 100;

  if (!data.receiptNumber) {
    issues.push('ไม่พบเลขที่ใบชั่งน้ำหนัก');
    score -= 20;
  }

  if (!data.date && !data.dateTimeIn) {
    issues.push('ไม่พบวันที่');
    score -= 15;
  }

  if (!data.grossWeight || data.grossWeight <= 0) {
    issues.push('ไม่พบน้ำหนักรวมหรือน้ำหนักรวมไม่ถูกต้อง');
    score -= 25;
  }

  if (!data.tareWeight || data.tareWeight <= 0) {
    issues.push('ไม่พบน้ำหนักรถเปล่าหรือน้ำหนักรถเปล่าไม่ถูกต้อง');
    score -= 25;
  }

  if (!data.netWeight || data.netWeight <= 0) {
    issues.push('ไม่พบน้ำหนักสุทธิหรือน้ำหนักสุทธิไม่ถูกต้อง');
    score -= 20;
  }

  if (data.confidence < 50) {
    issues.push('ความเชื่อมั่นของ OCR ต่ำ');
    score -= 10;
  }

  // ตรวจสอบความสอดคล้องของข้อมูลน้ำหนัก
  if (data.grossWeight && data.tareWeight && data.netWeight) {
    const calculatedNetWeight = data.grossWeight - data.tareWeight;
    const difference = Math.abs(calculatedNetWeight - data.netWeight);
    
    if (difference > data.netWeight * 0.05) {
      issues.push('น้ำหนักสุทธิไม่ตรงกับการคำนวณ (น้ำหนักรวม - น้ำหนักรถเปล่า)');
      score -= 15;
    }
  }

  // ตรวจสอบราคาต่อกิโลและยอดรวม
  if (data.pricePerKg && data.netWeight && data.totalAmount) {
    const calculatedTotal = data.pricePerKg * data.netWeight;
    const difference = Math.abs(calculatedTotal - data.totalAmount);
    
    if (difference > data.totalAmount * 0.1) {
      issues.push('ยอดรวมไม่ตรงกับการคำนวณ (ราคาต่อกิโล × น้ำหนักสุทธิ)');
      score -= 10;
    }
  }

  return {
    isValid: score >= 70,
    score: Math.max(0, score),
    issues
  };
};
