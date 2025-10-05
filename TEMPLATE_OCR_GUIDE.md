# คู่มือการใช้งาน Template-based OCR

## ภาพรวม

Template-based OCR เป็นระบบที่ช่วยให้การอ่านข้อมูลจากรูปภาพที่มีรูปแบบเหมือนกันสามารถแยกข้อมูลได้ตรงตำแหน่งเดียวกันเสมอ โดยไม่ต้องพึ่งพา regex หรือการวิเคราะห์ตำแหน่งแบบ dynamic

## หลักการทำงาน

### 1. กำหนด Template

- กำหนดตำแหน่งของแต่ละฟิลด์ในรูปภาพเป็น % ของขนาดรูปภาพ
- แต่ละ template จะเก็บข้อมูล:
  - ชื่อ template
  - ขนาดรูปภาพมาตรฐาน (width, height)
  - รายการฟิลด์พร้อมตำแหน่งและการตั้งค่า

### 2. การแยกข้อมูล

- OCR อ่านข้อความทั้งหมดพร้อม bounding box
- ใช้ template หาคำที่อยู่ในแต่ละตำแหน่งที่กำหนด
- ประมวลผลข้อความตามการตั้งค่าของแต่ละฟิลด์

### 3. ความแม่นยำ

- ไม่ขึ้นกับการเรียงลำดับของข้อความ
- ทำงานได้แม้รูปภาพมีความละเอียดต่างกัน
- ตำแหน่งถูกคำนวณเป็น relative position (%)

## โครงสร้าง Template

### OCRTemplate Interface

```typescript
interface OCRTemplate {
  id: string;
  name: string;
  description?: string;
  imageWidth: number; // ขนาดรูปภาพมาตรฐาน
  imageHeight: number;
  fields: OCRTemplateField[];
}
```

### OCRTemplateField Interface

```typescript
interface OCRTemplateField {
  name: string; // ชื่อฟิลด์ เช่น "licensePlate"
  label: string; // ชื่อแสดง เช่น "ทะเบียนรถ"
  type: "text" | "number" | "date" | "datetime";

  // ตำแหน่ง (เป็น % ของขนาดรูปภาพ)
  region: {
    x: number; // % from left (0-100)
    y: number; // % from top (0-100)
    width: number; // % ของความกว้าง
    height: number; // % ของความสูง
  };

  // การประมวลผล
  preprocessing?: {
    removeSpecialChars?: boolean;
    toUpperCase?: boolean;
    toLowerCase?: boolean;
    trim?: boolean;
    regex?: string;
  };

  // validation
  validation?: {
    required?: boolean;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
}
```

## ตัวอย่างการใช้งาน

### 1. สร้าง Template สำหรับใบชั่งน้ำหนัก

```typescript
const weightReceiptTemplate: OCRTemplate = {
  id: "weight-receipt-v1",
  name: "ใบชั่งน้ำหนัก (มาตรฐาน)",
  imageWidth: 1000,
  imageHeight: 1400,
  fields: [
    {
      name: "licensePlate",
      label: "ทะเบียนรถ",
      type: "text",
      region: { x: 20, y: 15, width: 30, height: 5 },
      preprocessing: {
        trim: true,
        toUpperCase: true,
      },
      validation: {
        required: true,
      },
    },
    {
      name: "weightIn",
      label: "น้ำหนักเข้า",
      type: "number",
      region: { x: 60, y: 45, width: 20, height: 5 },
      preprocessing: {
        trim: true,
      },
    },
    // ... ฟิลด์อื่นๆ
  ],
};
```

### 2. ใช้งาน API

#### สร้าง Template

```bash
POST /api/ocr-templates
Content-Type: application/json

{
  "name": "ใบชั่งน้ำหนัก แบบ A",
  "description": "Template สำหรับใบชั่งน้ำหนักรูปแบบ A",
  "imageWidth": 1000,
  "imageHeight": 1400,
  "fields": [
    {
      "name": "licensePlate",
      "label": "ทะเบียนรถ",
      "type": "text",
      "region": { "x": 20, "y": 15, "width": 30, "height": 5 }
    }
  ],
  "isDefault": true
}
```

#### ประมวลผล OCR ด้วย Template

```bash
POST /api/ocr/process-with-template
Content-Type: multipart/form-data

image: [รูปภาพ]
templateId: [template ID]
# หรือ
useDefault: true
```

#### ดึงรายการ Templates

```bash
GET /api/ocr-templates?isActive=true
```

## การกำหนดตำแหน่ง (Region)

### วิธีคำนวณตำแหน่ง

1. **ใช้เครื่องมือวัดตำแหน่ง**:

   - เปิดรูปภาพในโปรแกรมแก้ไข
   - วัดตำแหน่ง absolute (pixels)
   - แปลงเป็น % ของขนาดรูปภาพ

2. **ตัวอย่างการคำนวณ**:

   ```
   รูปภาพขนาด 1000 x 1400 pixels
   ฟิลด์อยู่ที่ x=200, y=210, width=300, height=70

   คำนวณเป็น %:
   x = (200 / 1000) * 100 = 20%
   y = (210 / 1400) * 100 = 15%
   width = (300 / 1000) * 100 = 30%
   height = (70 / 1400) * 100 = 5%
   ```

3. **การทดสอบ**:
   - อัปโหลดรูปภาพตัวอย่าง
   - ตรวจสอบข้อมูลที่แยกได้
   - ปรับตำแหน่งหากจำเป็น

## การประมวลผลข้อความ (Preprocessing)

### removeSpecialChars

```typescript
// Input: "กข-1234!"
preprocessing: {
  removeSpecialChars: true;
}
// Output: "กข1234"
```

### toUpperCase / toLowerCase

```typescript
// Input: "abc123"
preprocessing: {
  toUpperCase: true;
}
// Output: "ABC123"
```

### regex

```typescript
// Input: "รถเข้า 06/09/2025.10:13:03"
preprocessing: {
  regex: "\\d{2}/\\d{2}/\\d{4}\\.\\d{2}:\\d{2}:\\d{2}";
}
// Output: "06/09/2025.10:13:03"
```

### trim

```typescript
// Input: "  กข-1234  "
preprocessing: {
  trim: true;
}
// Output: "กข-1234"
```

## การ Validate ข้อมูล

### required

```typescript
validation: {
  required: true;
}
// ฟิลด์ต้องมีค่า
```

### pattern

```typescript
validation: {
  pattern: "^[ก-ฮ]{2}-\\d{4}$";
}
// ต้องตรงรูปแบบทะเบียนรถ
```

### minLength / maxLength

```typescript
validation: {
  minLength: 5,
  maxLength: 10
}
// ความยาวต้องอยู่ระหว่าง 5-10 ตัวอักษร
```

## ตัวอย่างผลลัพธ์

```json
{
  "success": true,
  "templateData": {
    "licensePlate": {
      "value": "กข-1234",
      "rawText": "กข-1234",
      "isValid": true,
      "errors": []
    },
    "weightIn": {
      "value": 25000,
      "rawText": "25,000",
      "isValid": true,
      "errors": []
    },
    "dateTimeIn": {
      "value": "06/09/2025.10:13:03",
      "rawText": "รถเข้า 06/09/2025.10:13:03",
      "isValid": true,
      "errors": []
    }
  },
  "templateUsed": "ใบชั่งน้ำหนัก (มาตรฐาน)"
}
```

## Best Practices

### 1. การออกแบบ Template

- ใช้ขนาดรูปภาพมาตรฐานที่เหมาะสม
- กำหนดตำแหน่งให้กว้างพอ (เผื่อข้อความยาวกว่าปกติ)
- ทดสอบกับรูปภาพหลายๆ แบบ

### 2. การตั้งชื่อฟิลด์

- ใช้ชื่อที่สื่อความหมาย (camelCase)
- ใช้ label ภาษาไทยที่อ่านง่าย

### 3. การ Validate

- กำหนด validation ตามความจำเป็น
- ใช้ regex สำหรับรูปแบบเฉพาะ
- ตรวจสอบ required fields

### 4. การจัดการ Multiple Templates

- สร้าง template แยกสำหรับรูปแบบที่แตกต่างกัน
- ใช้ isDefault สำหรับ template หลัก
- ตั้งชื่อ template ให้ชัดเจน

## การแก้ไขปัญหา

### ปัญหา: ข้อมูลไม่ตรงตำแหน่ง

**วิธีแก้**:

1. ตรวจสอบขนาดรูปภาพจริง
2. ปรับ region ให้กว้างขึ้น
3. ใช้เครื่องมือ visual editor

### ปัญหา: ข้อความอ่านไม่ถูกต้อง

**วิธีแก้**:

1. เพิ่ม preprocessing regex
2. ปรับ region ให้แม่นยำขึ้น
3. ปรับคุณภาพรูปภาพ

### ปัญหา: Validation ไม่ผ่าน

**วิธีแก้**:

1. ตรวจสอบ pattern ที่กำหนด
2. ปรับ validation rules
3. เพิ่ม preprocessing

## สรุป

Template-based OCR ช่วยให้:

- ✅ อ่านข้อมูลได้แม่นยำกว่า
- ✅ ไม่ขึ้นกับลำดับข้อความ
- ✅ ใช้งานซ้ำได้กับรูปภาพรูปแบบเดียวกัน
- ✅ ปรับแต่งได้ง่าย
- ✅ Validate ข้อมูลอัตโนมัติ

ระบบนี้เหมาะสำหรับ:

- ใบเสร็จ/ใบชั่งน้ำหนักที่มีรูปแบบคงที่
- เอกสารที่ต้องการความแม่นยำสูง
- การประมวลผลเอกสารจำนวนมากที่มีรูปแบบเดียวกัน
