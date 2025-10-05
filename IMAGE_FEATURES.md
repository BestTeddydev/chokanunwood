# ฟีเจอร์การจัดการรูปภาพและสถิติ

## ภาพรวม

ระบบจัดการรูปภาพและสถิติเป็นฟีเจอร์ที่ช่วยให้ผู้ใช้สามารถอัพโหลดรูปภาพใบเสร็จและประมวลผลด้วยเทคโนโลยี OCR เพื่ออ่านข้อความและบันทึกข้อมูลสถิติอัตโนมัติ

## ฟีเจอร์หลัก

### 1. การอัพโหลดรูปภาพ

- **Drag & Drop**: ลากและวางไฟล์รูปภาพได้
- **รองรับไฟล์**: JPEG, PNG, GIF, WebP
- **ขนาดสูงสุด**: 10MB
- **การตรวจสอบ**: ตรวจสอบประเภทไฟล์และขนาดอัตโนมัติ

### 2. การประมวลผล OCR

- **ภาษา**: รองรับภาษาไทยและอังกฤษ
- **เทคโนโลยี**: Tesseract.js
- **การปรับปรุงรูปภาพ**: ปรับขนาดและสร้าง thumbnail อัตโนมัติ
- **การแยกข้อมูล**: อ่านเลขที่ใบเสร็จ, วันที่, ยอดรวม, ภาษี, รายการสินค้า

### 3. การบันทึกข้อมูลสถิติ

- **ข้อมูลรูปภาพ**: เก็บข้อมูลไฟล์, ขนาด, ประเภท
- **ผลลัพธ์ OCR**: ข้อความที่อ่านได้, ความเชื่อมั่น
- **ข้อมูลที่แยกได้**: ข้อมูลใบเสร็จที่ประมวลผลแล้ว
- **การตรวจสอบ**: ประเมินความถูกต้องของข้อมูล

### 4. การแสดงสถิติ

- **สถิติภาพรวม**: จำนวนรูปภาพ, ความถูกต้องเฉลี่ย, เวลาประมวลผล
- **สถิติรายเดือน**: แยกตามเดือน
- **สถิติรายวัน**: 30 วันล่าสุด
- **สถิติรายผู้ขาย**: สำหรับแอดมิน

## การใช้งาน

### สำหรับผู้ขาย

1. **เข้าสู่ระบบ** และไปที่แดชบอร์ด
2. **คลิกแท็บ "จัดการรูปภาพ"** หรือไปที่ `/images`
3. **อัพโหลดรูปภาพ** โดยลากและวางหรือคลิกเลือกไฟล์
4. **รอการประมวลผล** ระบบจะประมวลผล OCR อัตโนมัติ
5. **ตรวจสอบผลลัพธ์** ในรายการรูปภาพ
6. **ดูสถิติ** ในแท็บสถิติและรายงาน

### สำหรับแอดมิน

1. **เข้าสู่ระบบแอดมิน**
2. **ดูสถิติทั้งหมด** ของผู้ขายทุกคน
3. **ตรวจสอบรูปภาพ** ที่ต้องตรวจสอบด้วยตนเอง
4. **จัดการข้อมูล** และแก้ไขหากจำเป็น

## API Endpoints

### อัพโหลดรูปภาพ

```
POST /api/images
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body:
- image: File (รูปภาพ)
- description: string (คำอธิบาย - ไม่บังคับ)
```

### ดึงรายการรูปภาพ

```
GET /api/images?page=1&limit=20&status=completed
Authorization: Bearer <token>
```

### ดึงข้อมูลรูปภาพเฉพาะ

```
GET /api/images/{id}
Authorization: Bearer <token>
```

### อัพเดตข้อมูลรูปภาพ

```
PUT /api/images/{id}
Authorization: Bearer <token>

Body:
{
  "parsedData": { ... },
  "status": "completed"
}
```

### ลบรูปภาพ

```
DELETE /api/images/{id}
Authorization: Bearer <token>
```

### ดึงสถิติ

```
GET /api/images/statistics?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

## โครงสร้างข้อมูล

### ImageAnalysis Model

```typescript
interface ImageAnalysis {
  _id: string;
  sellerId: ObjectId;
  imagePath: string; // เส้นทางไฟล์รูปภาพ
  thumbnailPath: string; // เส้นทางไฟล์ thumbnail
  originalFileName: string; // ชื่อไฟล์ต้นฉบับ
  fileSize: number; // ขนาดไฟล์ (bytes)
  mimeType: string; // ประเภทไฟล์
  ocrResult: OCRResult; // ผลลัพธ์ OCR
  parsedData: ParsedData; // ข้อมูลที่แยกได้
  validationResult: ValidationResult; // ผลการตรวจสอบ
  status: "processing" | "completed" | "failed" | "manual_review";
  processingTime: number; // เวลาประมวลผล (ms)
  createdAt: Date;
  updatedAt: Date;
}
```

### OCRResult

```typescript
interface OCRResult {
  text: string; // ข้อความที่อ่านได้ทั้งหมด
  confidence: number; // ความเชื่อมั่นโดยรวม
  words: Word[]; // คำแต่ละคำ
  lines: Line[]; // บรรทัดแต่ละบรรทัด
}
```

### ParsedData

```typescript
interface ParsedData {
  receiptNumber?: string; // เลขที่ใบเสร็จ
  date?: string; // วันที่
  items: Item[]; // รายการสินค้า
  subtotal: number; // ยอดรวมก่อนภาษี
  tax: number; // ภาษี
  total: number; // ยอดรวม
  paymentMethod?: string; // วิธีการชำระเงิน
  customerInfo?: string; // ข้อมูลลูกค้า
  confidence: number; // ความเชื่อมั่นของข้อมูล
}
```

## การตั้งค่า

### Environment Variables

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/chokanunwood

# Authentication
JWT_SECRET=your-jwt-secret

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_DIR=public/uploads
```

### การปรับแต่ง OCR

- **ภาษา**: ปรับได้ใน `src/lib/ocr.ts`
- **Patterns**: ปรับรูปแบบการอ่านข้อมูลได้
- **Confidence**: ตั้งค่าความเชื่อมั่นขั้นต่ำได้

## การแก้ไขปัญหา

### ปัญหาที่พบบ่อย

1. **OCR ไม่ทำงาน**

   - ตรวจสอบว่า Tesseract.js ติดตั้งถูกต้อง
   - ตรวจสอบรูปแบบของรูปภาพ
   - ลองใช้รูปภาพที่มีคุณภาพดีขึ้น

2. **การอ่านข้อมูลไม่ถูกต้อง**

   - ปรับแต่ง patterns ใน `parseReceiptText`
   - เพิ่มรูปแบบใหม่สำหรับใบเสร็จประเภทต่างๆ
   - ใช้ manual review สำหรับข้อมูลที่ซับซ้อน

3. **ไฟล์อัพโหลดไม่ได้**

   - ตรวจสอบขนาดไฟล์ (ต้องไม่เกิน 10MB)
   - ตรวจสอบประเภทไฟล์ (JPEG, PNG, GIF, WebP เท่านั้น)
   - ตรวจสอบสิทธิ์การเขียนไฟล์ในโฟลเดอร์ uploads

4. **ประสิทธิภาพช้า**
   - ปรับขนาดรูปภาพก่อนประมวลผล
   - ใช้ thumbnail สำหรับการแสดงผล
   - จำกัดจำนวนไฟล์ที่ประมวลผลพร้อมกัน

## การพัฒนาต่อ

### ฟีเจอร์ที่สามารถเพิ่มได้

- **Batch Upload**: อัพโหลดหลายไฟล์พร้อมกัน
- **Auto Crop**: ตัดรูปภาพใบเสร็จอัตโนมัติ
- **Template Matching**: จับคู่กับเทมเพลตใบเสร็จ
- **Machine Learning**: ปรับปรุงความแม่นยำด้วย ML
- **Real-time Processing**: ประมวลผลแบบ real-time
- **Export Data**: ส่งออกข้อมูลเป็น Excel/CSV

### การปรับปรุงประสิทธิภาพ

- **Image Compression**: บีบอัดรูปภาพอัตโนมัติ
- **Caching**: เก็บผลลัพธ์ OCR ไว้ใน cache
- **Queue System**: ใช้ queue สำหรับประมวลผล
- **CDN**: ใช้ CDN สำหรับเก็บรูปภาพ
- **Database Indexing**: เพิ่ม index สำหรับการค้นหา

## License

MIT License
