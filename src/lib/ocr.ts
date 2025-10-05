import { ImageAnnotatorClient } from '@google-cloud/vision';
import { readFileSync } from 'fs';
import { extractDataWithTemplate, PREDEFINED_TEMPLATES, type OCRTemplate } from './ocr-template';

export interface OCRResult {
  text: string;
  confidence: number;
  words: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
  lines: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
}

export interface ParsedWeightData {
  receiptNumber?: string;
  date?: string;
  time?: string;
  dateTimeIn?: string; // เวลารถเข้า
  dateTimeOut?: string; // เวลารถออก
  licensePlate?: string; // ทะเบียนรถ
  companyName?: string; // ชื่อบริษัท/สถานีชั่ง
  customerName?: string; // ชื่อลูกค้า
  customerAddress?: string; // ที่อยู่ลูกค้า
  vehicleType?: string; // ประเภทรถ
  driverName?: string; // ชื่อคนขับ
  // ข้อมูลน้ำหนัก
  weightIn?: number; // น้ำหนักเข้า (กก.)
  weightOut?: number; // น้ำหนักออก (กก.)
  netWeight?: number; // น้ำหนักสุทธิ (กก.)
  tareWeight?: number; // น้ำหนักรถเปล่า
  grossWeight?: number; // น้ำหนักรวม
  deductWeight?: number; // หักน้ำหนัก
  remainingWeight?: number; // น้ำหนักคงเหลือ
  // ข้อมูลสินค้า
  productName?: string; // ชื่อสินค้า
  productType?: string; // ประเภทสินค้า
  // ข้อมูลการชำระเงิน
  pricePerKg?: number; // ราคาต่อกิโล
  price?: number; // ราคา
  totalAmount?: number; // ยอดรวม
  amount?: number; // เป็นเงิน
  pen?: number; // เป็นเงิน (จาก OCR)
  remaining?: number; // คงเหลือ
  balance?: number; // คงเหลือ (จาก OCR)
  deductMoney?: number; // หักเงิน
  hak?: number; // หักเงิน (จาก OCR)
  paymentMethod?: string; // วิธีการชำระเงิน
  // ข้อมูลเพิ่มเติม
  location?: string; // สถานที่ชั่ง
  operator?: string; // ผู้ปฏิบัติงาน
  notes?: string; // หมายเหตุ
  confidence: number;
}
const Credentials = JSON.parse(JSON.stringify({
  "type": "service_account",
  "project_id": "chonburi-baff9",
  "private_key_id": "7eb41202a3ce2c18b1f5044623e9b4831492c22f",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCkRt86WhXLyVIB\nb/KKU4ffHtY+E0WJt+SNz70ORxRR2KR/+A+t/JgDa5zbayqmjyxniafwxcOrT6T1\noCUssSgqY5l1Nu/WiiZlct3QPDw0ZvM/o0wOGQOGOioFSQKIzWS88RilsJZ2/mYd\nhIIvplFX+C9HfZL5+rdR1B1R0f0EWNmWxu1FAxYlI/PFCF0y79yM1BxZGZH9a4e7\nSUrBdzCSrYOHtazhj1cCeThG6yi3zjShig6qA1YllMC0fAYMyovLAOxNIYdlWJmm\nhSgxNgsTwy6QGVvTgudhoPHVG0M5vKzj20hoas2hB4sFg6gtngNWxBBuhUgM/qwV\n+Kped0HXAgMBAAECggEAB/jqh23sxd2IzcoNhroEC4d3FT8hLkxO2rT8s08uxMQT\nQ6SZujNaezwDOkDKqpejK4kqLcyjMNKmKkdx1mfoj5oSzfXzEMHWmDDJY/wwXcir\nQGjf3YVIPwDenjALX/E71NGMhSn7O14gPYl7Oe3D39WLEdidw+TvdZiqLZjXwxiq\n0JUIrfQDYoP6O1rkc+soBa3EMRKlswhei6Z+b/N8U0fikNNzMl3dO4Q3m2kU+ILW\nHy95qGAESdlU3TpwOijnljSRB3Wp9i/7JXpTwn97sNu34TBekl+gF4xOaMwEaaDN\na9870Ff2nvVIlxk0WDPUFruCR0kle5nqAOAjJ2TxjQKBgQDao8n2GZCHfegiN5BF\nuKYJUZdeSxBxpscn5GYp23p22YgchUvOZha4NaWCXigzM6f/Z5NB3Cxb/doysAvF\nSyebtGXQpJyyZ4gS/uxU+MvlN0S7Op9pIPx1Gixek3ihkkByRKIyk2ik5huluaDH\nLwys4abR5kzOA/RyVnn7WPjYswKBgQDAWQWjLc5zPnI10SbP0O13kOVrr42C4nLT\ngK3BmiGRYESGOQZr1p8q0qqmhnerdRzw2RYAsTYakDxotIb+vwzX7quW97S67Ky4\nmjKK9Dg6hRat26JLBCBtb4w+K20CB6dyylArzLxgb5cOCLvD3UVfGvT/hkt9t8sI\nORrK6KucTQKBgAcSlU3otcwsPn4c3gXjWzuh8AuU0gtbIcYglU11VBjUIJsLlNAw\nbTu4QIpfEV3WpfCVISZYQPcY1x4co8TWEYnv4/tD1+3Ne5FhvbNh+PaJOyfzVYTJ\nFGGVXyoQCy7u1DbeEYEhU5lB+FL8Fj9bPkW5ZvQTRxjC9/1a3sdKsYIRAoGBAIJU\nT4OPqBFiQJTCkN/DGwQnA6yBmQsUUOWKjTFfNFuCtSuVPAqZs+OaNtL6zd85TVDM\nZyI08QnyrVvs5oN6BEPTjiSO1sDJWQcERDbu36KXRxSqez8FHsvIB2igmA4GDamz\n97qV0RYuxlVWCZPfPAADDfqNjl0yyblaqBLQsGcJAoGAKSCpTuDNOcySg2vamREv\nP0I2useiDf/ZYjBKBjxWXTXBeS/bC1UJeW/J5pBx2cl7Qhv+urUPT0127PSNsSUf\nCwnDhHd6g6QDrF16MdTbfbmuq9GexeYCANffTuqsdWOc+Jk/FcKIe5BIBCC4Rvd4\n2LO7lINebhWqTuVuODjhJvY=\n-----END PRIVATE KEY-----\n",
  "client_email": "chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com",
  "client_id": "105322308327137840576",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/chokanun-cloud-vision%40chonburi-baff9.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
}))
// ฟังก์ชันอ่านข้อความจากรูปภาพพร้อม template
export const extractTextFromImage = async (imagePath: string, template?: OCRTemplate): Promise<OCRResult & { templateData?: any }> => {
  try {
    // ใช้ Google Vision API
    const client = new ImageAnnotatorClient({
      credentials: Credentials,
      // ใช้ service account key หรือ environment variables
      // keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS, // ถ้ามีไฟล์ key
      // หรือใช้ environment variable GOOGLE_APPLICATION_CREDENTIALS
      // หรือใช้ Application Default Credentials (ADC)
    });

    // อ่านไฟล์รูปภาพ
    const imageBuffer = readFileSync(imagePath);

    // เรียกใช้ Google Vision API
    const [visionResult] = await client.textDetection({
      image: {
        content: imageBuffer,
      },
    });

    const detections = visionResult.textAnnotations;
    
    if (!detections || detections.length === 0) {
      throw new Error('ไม่พบข้อความในรูปภาพ');
    }
    // console.log('===============detections=====================');
    // console.log(detections);
    // console.log('====================================');
    // ข้อความทั้งหมด
    const fullText = detections[0].description || '';
    // console.log('==============fullText======================');
    // console.log(fullText);
    // console.log('====================================');
    // แยกคำและบรรทัด
    const words: Array<{
      text: string;
      confidence: number;
      bbox: { x0: number; y0: number; x1: number; y1: number; };
    }> = [];

    const lines: Array<{
      text: string;
      confidence: number;
      bbox: { x0: number; y0: number; x1: number; y1: number; };
    }> = [];

    // ประมวลผล detections (ข้าม full text annotation)
    for (let i = 1; i < detections.length; i++) {
      const detection = detections[i];
      if (detection.boundingPoly && detection.boundingPoly.vertices) {
        const vertices = detection.boundingPoly.vertices;
        const bbox = {
          x0: vertices[0]?.x || 0,
          y0: vertices[0]?.y || 0,
          x1: vertices[2]?.x || 0,
          y1: vertices[2]?.y || 0
        };

        words.push({
          text: detection.description || '',
          confidence: 0.9, // Google Vision ไม่ให้ confidence score แยก
          bbox
        });
      }
    }

    // แยกบรรทัดจากข้อความทั้งหมด
    const textLines = fullText.split('\n').filter(line => line.trim().length > 0);
    textLines.forEach((line, index) => {
      lines.push({
        text: line.trim(),
        confidence: 0.9,
        bbox: {
          x0: 0,
          y0: index * 20,
          x1: 1000,
          y1: (index + 1) * 20
        }
      });
    });

    const ocrResult: OCRResult & { templateData?: any } = {
      text: fullText,
      confidence: 90, // Google Vision มีความแม่นยำสูง
      words,
      lines
    };
    
    // ถ้ามี template ให้แยกข้อมูลตาม template
    if (template) {
      // ต้องรู้ขนาดรูปภาพจริง - ใช้ขนาดจาก template เป็น default
      const imageWidth = template.imageWidth;
      const imageHeight = template.imageHeight;
      
      const templateData = extractDataWithTemplate(template, words, imageWidth, imageHeight);
      ocrResult.templateData = templateData;
    }
    
    return ocrResult;
  } catch (error) {
    console.error('Google Vision OCR Error:', error);
    
    // Fallback to mock data if Google Vision fails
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
      confidence: 75.0, // Lower confidence for fallback
      words: [],
      lines: mockText.split('\n').map(line => ({
        text: line,
        confidence: 75.0,
        bbox: { x0: 0, y0: 0, x1: 0, y1: 0 }
      }))
    };
  }
};

// ฟังก์ชันแปลงรูปแบบวันที่ให้เข้ากับ input datetime-local
const convertToDateTimeLocal = (dateTimeStr: string): string => {
  if (!dateTimeStr) return '';
  
  try {
    // รูปแบบ: DD/MM/YYYY HH:mm:ss
    const match = dateTimeStr.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/);
    if (match) {
      const [, day, month, year, hour, minute] = match;
      // แปลงเป็น YYYY-MM-DDTHH:mm (รูปแบบ datetime-local)
      return `${year}-${month}-${day}T${hour}:${minute}`;
    }
    
    // รูปแบบ: DD/MM/YYYY.HH:mm:ss
    const match2 = dateTimeStr.match(/(\d{2})\/(\d{2})\/(\d{4})\.(\d{2}):(\d{2}):(\d{2})/);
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

// ฟังก์ชันแยกข้อมูลจากข้อความใบชั่งน้ำหนัก
export const parseWeightText = (text: string, confidence: number): ParsedWeightData => {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const result: ParsedWeightData = {
    confidence
  };

if (lines.length >= 5) {
    result.licensePlate = lines[5];
  }
if (lines.length >= 9) {
    // รูปแบบ: รถเข้า _ _ _ _ 06/09/2025.10:13:03
    const dateTimeInMatch = lines[9].match(/(\d{2}\/\d{2}\/\d{4})\.(\d{2}:\d{2}:\d{2})/);
    if (dateTimeInMatch) {
      const dateTimeStr = `${dateTimeInMatch[1]} ${dateTimeInMatch[2]}`;
      result.dateTimeIn = convertToDateTimeLocal(dateTimeStr);
    } else {
      // fallback: ลบตัวอักษรที่ไม่ใช่ตัวเลขและเครื่องหมาย
      const cleanedStr = lines[9].replace(/[^\d/:]/g, '');
      result.dateTimeIn = convertToDateTimeLocal(cleanedStr);
    }
  }
 if (lines.length >= 10) {
    // รูปแบบ: รถออก 06/09/2025.11:30:21
    const dateTimeOutMatch = lines[10].match(/(\d{2}\/\d{2}\/\d{4})\.(\d{2}:\d{2}:\d{2})/);
    if (dateTimeOutMatch) {
      const dateTimeStr = `${dateTimeOutMatch[1]} ${dateTimeOutMatch[2]}`;
      result.dateTimeOut = convertToDateTimeLocal(dateTimeStr);
    } else {
      // fallback: ลบตัวอักษรที่ไม่ใช่ตัวเลขและเครื่องหมาย
      const cleanedStr = lines[10].replace(/[^\d/:]/g, '');
      result.dateTimeOut = convertToDateTimeLocal(cleanedStr);
    }
  } 
if (lines.length >= 15) {
    result.receiptNumber = lines[15];
  }
if (lines.length >= 16) {
    result.weightIn = parseFloat(lines[16]);
  }
if (lines.length >= 17) {
    result.weightOut = parseFloat(lines[17]);
  }
if (lines.length >= 18) {
    result.netWeight = parseFloat(lines[18]);
  }
if (lines.length >= 20) {
    result.tareWeight = parseFloat(lines[20]);
  }
if (lines.length >= 23) {
    result.grossWeight = parseFloat(lines[23]);
  }
if (lines.length >= 26) {
    result.price = parseFloat(lines[26]);
  }
if (lines.length >= 28) {
    result.pen = parseFloat(lines[28]);
  }
if (lines.length >= 31) {
    result.hak = parseFloat(lines[31]);
  }
if (lines.length >= 33) {
    result.balance = parseFloat(lines[33]);
  }


  console.log('Final parsed result:', result);
  return result;
};

// ฟังก์ชันประเมินความถูกต้องของข้อมูลใบชั่งน้ำหนัก
export const validateWeightData = (data: ParsedWeightData): {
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

  if (!data.date) {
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
    
    if (difference > data.netWeight * 0.05) { // ต่างกันมากกว่า 5%
      issues.push('น้ำหนักสุทธิไม่ตรงกับการคำนวณ (น้ำหนักรวม - น้ำหนักรถเปล่า)');
      score -= 15;
    }
  }

  // ตรวจสอบราคาต่อกิโลและยอดรวม
  if (data.pricePerKg && data.netWeight && data.totalAmount) {
    const calculatedTotal = data.pricePerKg * data.netWeight;
    const difference = Math.abs(calculatedTotal - data.totalAmount);
    
    if (difference > data.totalAmount * 0.1) { // ต่างกันมากกว่า 10%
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

