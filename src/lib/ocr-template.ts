// Template-based OCR System
// ระบบนี้ใช้สำหรับกำหนดตำแหน่งของข้อมูลในรูปภาพที่มีรูปแบบเดียวกัน

export interface OCRTemplate {
  id: string;
  name: string;
  description?: string;
  // ขนาดรูปภาพมาตรฐาน (สำหรับคำนวณ relative position)
  imageWidth: number;
  imageHeight: number;
  // กำหนดตำแหน่งของแต่ละฟิลด์ (เป็น % ของขนาดรูปภาพ)
  fields: OCRTemplateField[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OCRTemplateField {
  name: string; // เช่น "licensePlate", "weightIn", "dateTimeIn"
  label: string; // ชื่อที่แสดง เช่น "ทะเบียนรถ"
  type: 'text' | 'number' | 'date' | 'datetime';
  // ตำแหน่งของข้อมูล (เป็น % ของขนาดรูปภาพ)
  region: {
    x: number; // % from left (0-100)
    y: number; // % from top (0-100)
    width: number; // % of image width
    height: number; // % of image height
  };
  // การประมวลผลเพิ่มเติม
  preprocessing?: {
    removeSpecialChars?: boolean;
    toUpperCase?: boolean;
    toLowerCase?: boolean;
    trim?: boolean;
    regex?: string; // regex pattern สำหรับ extract ข้อมูล
  };
  // validation
  validation?: {
    required?: boolean;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
}

// ฟังก์ชันแปลง absolute coordinates เป็น relative (%)
export function absoluteToRelative(
  x: number,
  y: number,
  width: number,
  height: number,
  imageWidth: number,
  imageHeight: number
): { x: number; y: number; width: number; height: number } {
  return {
    x: (x / imageWidth) * 100,
    y: (y / imageHeight) * 100,
    width: (width / imageWidth) * 100,
    height: (height / imageHeight) * 100,
  };
}

// ฟังก์ชันแปลง relative (%) เป็น absolute coordinates
export function relativeToAbsolute(
  region: { x: number; y: number; width: number; height: number },
  imageWidth: number,
  imageHeight: number
): { x: number; y: number; width: number; height: number } {
  return {
    x: (region.x / 100) * imageWidth,
    y: (region.y / 100) * imageHeight,
    width: (region.width / 100) * imageWidth,
    height: (region.height / 100) * imageHeight,
  };
}

// ฟังก์ชันหาข้อความในตำแหน่งที่กำหนด
export function extractTextFromRegion(
  words: Array<{ text: string; bbox: { x0: number; y0: number; x1: number; y1: number } }>,
  region: { x: number; y: number; width: number; height: number },
  imageWidth: number,
  imageHeight: number
): string {
  const absoluteRegion = relativeToAbsolute(region, imageWidth, imageHeight);
  
  // หาคำที่อยู่ในบริเวณที่กำหนด
  const wordsInRegion = words.filter((word) => {
    const wordCenterX = (word.bbox.x0 + word.bbox.x1) / 2;
    const wordCenterY = (word.bbox.y0 + word.bbox.y1) / 2;
    
    return (
      wordCenterX >= absoluteRegion.x &&
      wordCenterX <= absoluteRegion.x + absoluteRegion.width &&
      wordCenterY >= absoluteRegion.y &&
      wordCenterY <= absoluteRegion.y + absoluteRegion.height
    );
  });
  
  // เรียงคำตามตำแหน่ง (บนลงล่าง แล้วซ้ายไปขวา)
  wordsInRegion.sort((a, b) => {
    const tolerance = 10; // tolerance สำหรับบรรทัดเดียวกัน
    if (Math.abs(a.bbox.y0 - b.bbox.y0) < tolerance) {
      return a.bbox.x0 - b.bbox.x0; // เรียงซ้ายไปขวา
    }
    return a.bbox.y0 - b.bbox.y0; // เรียงบนลงล่าง
  });
  
  return wordsInRegion.map((w) => w.text).join(' ');
}

// ฟังก์ชันประมวลผลข้อความตามการตั้งค่า
export function preprocessText(text: string, preprocessing?: OCRTemplateField['preprocessing']): string {
  if (!preprocessing) return text;
  
  let result = text;
  
  if (preprocessing.trim) {
    result = result.trim();
  }
  
  if (preprocessing.removeSpecialChars) {
    result = result.replace(/[^a-zA-Z0-9ก-๙\s]/g, '');
  }
  
  if (preprocessing.toUpperCase) {
    result = result.toUpperCase();
  }
  
  if (preprocessing.toLowerCase) {
    result = result.toLowerCase();
  }
  
  if (preprocessing.regex) {
    const match = result.match(new RegExp(preprocessing.regex));
    result = match ? match[0] : result;
  }
  
  return result;
}

// ฟังก์ชันแปลงข้อความตามประเภท
export function convertToType(text: string, type: OCRTemplateField['type']): any {
  switch (type) {
    case 'number':
      const num = parseFloat(text.replace(/[^\d.-]/g, ''));
      return isNaN(num) ? null : num;
    case 'date':
    case 'datetime':
      // พยายามแปลงเป็นวันที่
      return text; // สามารถเพิ่ม date parsing logic ได้
    case 'text':
    default:
      return text;
  }
}

// ฟังก์ชัน validate ข้อมูล
export function validateField(
  value: any,
  validation?: OCRTemplateField['validation']
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!validation) {
    return { isValid: true, errors: [] };
  }
  
  if (validation.required && (!value || value.toString().trim() === '')) {
    errors.push('ฟิลด์นี้จำเป็นต้องกรอก');
  }
  
  if (validation.pattern && value) {
    const regex = new RegExp(validation.pattern);
    if (!regex.test(value.toString())) {
      errors.push('รูปแบบข้อมูลไม่ถูกต้อง');
    }
  }
  
  if (validation.minLength && value && value.toString().length < validation.minLength) {
    errors.push(`ความยาวต้องไม่น้อยกว่า ${validation.minLength} ตัวอักษร`);
  }
  
  if (validation.maxLength && value && value.toString().length > validation.maxLength) {
    errors.push(`ความยาวต้องไม่เกิน ${validation.maxLength} ตัวอักษร`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ฟังก์ชันแยกข้อมูลจากรูปภาพด้วย Template
export function extractDataWithTemplate(
  template: OCRTemplate,
  words: Array<{ text: string; bbox: { x0: number; y0: number; x1: number; y1: number } }>,
  imageWidth: number,
  imageHeight: number
): { [key: string]: any } {
  const result: { [key: string]: any } = {};
  
  for (const field of template.fields) {
    // แยกข้อความจากตำแหน่งที่กำหนด
    let text = extractTextFromRegion(words, field.region, imageWidth, imageHeight);
    
    // ประมวลผลข้อความ
    text = preprocessText(text, field.preprocessing);
    
    // แปลงเป็นประเภทที่ต้องการ
    const value = convertToType(text, field.type);
    
    // validate
    const validation = validateField(value, field.validation);
    
    result[field.name] = {
      value,
      rawText: text,
      isValid: validation.isValid,
      errors: validation.errors,
    };
  }
  
  return result;
}

// Templates ที่กำหนดไว้ล่วงหน้า
export const PREDEFINED_TEMPLATES: { [key: string]: OCRTemplate } = {
  // Template สำหรับใบชั่งน้ำหนัก
  weightReceipt: {
    id: 'weight-receipt-v1',
    name: 'ใบชั่งน้ำหนัก (มาตรฐาน)',
    description: 'Template สำหรับใบชั่งน้ำหนักรูปแบบมาตรฐาน',
    imageWidth: 1000,
    imageHeight: 1400,
    fields: [
      {
        name: 'licensePlate',
        label: 'ทะเบียนรถ',
        type: 'text',
        region: { x: 20, y: 15, width: 30, height: 5 },
        preprocessing: {
          trim: true,
          toUpperCase: true,
          removeSpecialChars: false,
        },
        validation: {
          required: true,
        },
      },
      {
        name: 'dateTimeIn',
        label: 'เวลารถเข้า',
        type: 'datetime',
        region: { x: 20, y: 25, width: 40, height: 5 },
        preprocessing: {
          trim: true,
          regex: '\\d{2}/\\d{2}/\\d{4}\\.\\d{2}:\\d{2}:\\d{2}',
        },
      },
      {
        name: 'dateTimeOut',
        label: 'เวลารถออก',
        type: 'datetime',
        region: { x: 20, y: 30, width: 40, height: 5 },
        preprocessing: {
          trim: true,
          regex: '\\d{2}/\\d{2}/\\d{4}\\.\\d{2}:\\d{2}:\\d{2}',
        },
      },
      {
        name: 'receiptNumber',
        label: 'เลขที่ใบเสร็จ',
        type: 'text',
        region: { x: 20, y: 40, width: 30, height: 5 },
        preprocessing: {
          trim: true,
        },
        validation: {
          required: true,
        },
      },
      {
        name: 'weightIn',
        label: 'น้ำหนักเข้า',
        type: 'number',
        region: { x: 60, y: 45, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
      },
      {
        name: 'weightOut',
        label: 'น้ำหนักออก',
        type: 'number',
        region: { x: 60, y: 50, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
      },
      {
        name: 'netWeight',
        label: 'น้ำหนักสุทธิ',
        type: 'number',
        region: { x: 60, y: 55, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
        validation: {
          required: true,
        },
      },
      {
        name: 'price',
        label: 'ราคา',
        type: 'number',
        region: { x: 60, y: 65, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
      },
      {
        name: 'amount',
        label: 'เป็นเงิน',
        type: 'number',
        region: { x: 60, y: 70, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
      },
      {
        name: 'balance',
        label: 'คงเหลือ',
        type: 'number',
        region: { x: 60, y: 80, width: 20, height: 5 },
        preprocessing: {
          trim: true,
        },
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};
