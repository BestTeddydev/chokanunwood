import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromImage, parseWeightText } from '@/lib/ocr';
import { extractTextFromImageWithDocumentAI, parseWeightTextWithDocumentAI } from '@/lib/document-ai';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export interface OCRComparisonResult {
  visionAPI: {
    success: boolean;
    ocrResult?: any;
    parsedData?: any;
    error?: string;
    processingTime: number;
  };
  documentAI: {
    success: boolean;
    ocrResult?: any;
    parsedData?: any;
    error?: string;
    processingTime: number;
  };
  comparison: {
    textSimilarity: number;
    confidenceDifference: number;
    dataAccuracy: number;
    recommendation: string;
  };
  imagePath: string;
}

// POST - เปรียบเทียบ OCR ระหว่าง Vision API และ Document AI
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'กรุณาอัปโหลดรูปภาพ' },
        { status: 400 }
      );
    }
    
    // ตรวจสอบประเภทไฟล์
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น' },
        { status: 400 }
      );
    }
    
    // บันทึกไฟล์ชั่วคราว
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const timestamp = Date.now();
    const filename = `temp_${timestamp}_comparison.jpg`;
    const filepath = join(process.cwd(), 'public', 'uploads', filename);
    
    await writeFile(filepath, buffer);
    
    const result: OCRComparisonResult = {
      visionAPI: { success: false, processingTime: 0 },
      documentAI: { success: false, processingTime: 0 },
      comparison: {
        textSimilarity: 0,
        confidenceDifference: 0,
        dataAccuracy: 0,
        recommendation: ''
      },
      imagePath: `/uploads/${filename}`
    };
    
    // ประมวลผลด้วย Vision API
    try {
      const visionStartTime = Date.now();
      const visionOCRResult = await extractTextFromImage(filepath);
      const visionParsedData = parseWeightText(visionOCRResult.text, visionOCRResult.confidence);
      const visionEndTime = Date.now();
      
      result.visionAPI = {
        success: true,
        ocrResult: visionOCRResult,
        parsedData: visionParsedData,
        processingTime: visionEndTime - visionStartTime
      };
    } catch (error) {
      console.error('Vision API Error:', error);
      result.visionAPI = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime: 0
      };
    }
    
    // ประมวลผลด้วย Document AI
    try {
      const documentAIStartTime = Date.now();
      const documentAIOCRResult = await extractTextFromImageWithDocumentAI(filepath);
      const documentAIParsedData = parseWeightTextWithDocumentAI(
        documentAIOCRResult.text, 
        documentAIOCRResult.confidence,
        documentAIOCRResult.entities
      );
      const documentAIEndTime = Date.now();
      
      result.documentAI = {
        success: true,
        ocrResult: documentAIOCRResult,
        parsedData: documentAIParsedData,
        processingTime: documentAIEndTime - documentAIStartTime
      };
    } catch (error) {
      console.error('Document AI Error:', error);
      result.documentAI = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime: 0
      };
    }
    
    // เปรียบเทียบผลลัพธ์
    if (result.visionAPI.success && result.documentAI.success) {
      // คำนวณความคล้ายคลึงของข้อความ
      const textSimilarity = calculateTextSimilarity(
        result.visionAPI.ocrResult.text,
        result.documentAI.ocrResult.text
      );
      
      // คำนวณความต่างของ confidence
      const confidenceDifference = Math.abs(
        result.visionAPI.ocrResult.confidence - result.documentAI.ocrResult.confidence
      );
      
      // คำนวณความถูกต้องของข้อมูล
      const dataAccuracy = calculateDataAccuracy(
        result.visionAPI.parsedData,
        result.documentAI.parsedData
      );
      
      // ให้คำแนะนำ
      let recommendation = '';
      if (textSimilarity > 0.8 && confidenceDifference < 10) {
        recommendation = 'ทั้งสอง API ให้ผลลัพธ์ที่คล้ายคลึงกัน แนะนำใช้ Document AI';
      } else if (result.documentAI.ocrResult.confidence > result.visionAPI.ocrResult.confidence) {
        recommendation = 'Document AI ให้ความเชื่อมั่นสูงกว่า แนะนำใช้ Document AI';
      } else if (result.visionAPI.ocrResult.confidence > result.documentAI.ocrResult.confidence) {
        recommendation = 'Vision API ให้ความเชื่อมั่นสูงกว่า แต่แนะนำใช้ Document AI สำหรับ entities';
      } else {
        recommendation = 'ควรตรวจสอบผลลัพธ์ทั้งสองอย่างละเอียด แนะนำใช้ Document AI เป็นหลัก';
      }
      
      result.comparison = {
        textSimilarity,
        confidenceDifference,
        dataAccuracy,
        recommendation
      };
    }
    
    return NextResponse.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('Error processing OCR comparison:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการประมวลผล' },
      { status: 500 }
    );
  }
}

// ฟังก์ชันคำนวณความคล้ายคลึงของข้อความ
function calculateTextSimilarity(text1: string, text2: string): number {
  if (!text1 || !text2) return 0;
  
  // แปลงเป็นตัวพิมพ์เล็กและลบช่องว่าง
  const cleanText1 = text1.toLowerCase().replace(/\s+/g, '');
  const cleanText2 = text2.toLowerCase().replace(/\s+/g, '');
  
  if (cleanText1 === cleanText2) return 1;
  
  // ใช้ Levenshtein distance
  const distance = levenshteinDistance(cleanText1, cleanText2);
  const maxLength = Math.max(cleanText1.length, cleanText2.length);
  
  return maxLength === 0 ? 0 : (maxLength - distance) / maxLength;
}

// ฟังก์ชันคำนวณ Levenshtein distance
function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i++) {
    matrix[0][i] = i;
  }
  
  for (let j = 0; j <= str2.length; j++) {
    matrix[j][0] = j;
  }
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }
  
  return matrix[str2.length][str1.length];
}

// ฟังก์ชันคำนวณความถูกต้องของข้อมูล
function calculateDataAccuracy(data1: any, data2: any): number {
  const fields = [
    'receiptNumber', 'dateTimeIn', 'dateTimeOut', 'weightIn', 'weightOut', 
    'netWeight', 'price', 'amount', 'balance'
  ];
  
  let matches = 0;
  let totalFields = 0;
  
  for (const field of fields) {
    if (data1[field] !== undefined || data2[field] !== undefined) {
      totalFields++;
      if (data1[field] === data2[field]) {
        matches++;
      } else if (typeof data1[field] === 'number' && typeof data2[field] === 'number') {
        // เปรียบเทียบตัวเลขด้วย tolerance
        const tolerance = Math.abs(data1[field]) * 0.05; // 5% tolerance
        if (Math.abs(data1[field] - data2[field]) <= tolerance) {
          matches++;
        }
      }
    }
  }
  
  return totalFields === 0 ? 0 : matches / totalFields;
}
