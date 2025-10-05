# 🎉 ระบบขายไม้ - Wood Sales Management System

## 📋 ภาพรวม

ระบบจัดการการขายไม้ที่ครบครัน พร้อมระบบ OCR สำหรับอ่านใบเสร็จและการสรุปรายรับ-รายจ่ายอัตโนมัติ

## ✨ ฟีเจอร์หลัก

### 🔐 ระบบผู้ใช้

- **การลงทะเบียน**: ผู้ขายและแอดมิน
- **การเข้าสู่ระบบ**: JWT Authentication
- **การจัดการข้อมูล**: ข้อมูลส่วนตัวและธุรกิจ

### 🚛 ระบบผู้ขาย

- **ลงทะเบียนข้อมูลธุรกิจ**: ชื่อธุรกิจ, ใบอนุญาต, หมายเลขประจำตัวผู้เสียภาษี
- **จัดการรถขนส่ง**: ทะเบียนรถ, ประเภทรถ, ยี่ห้อ, รุ่น, ปี, ความจุ
- **อัพโหลดใบเสร็จ**: อัพโหลดและจัดการใบเสร็จ
- **ดูรายงาน**: สถิติการขายและรายได้

### 👨‍💼 ระบบแอดมิน

- **จัดการผู้ใช้**: อนุมัติและจัดการข้อมูลผู้ขาย
- **ตรวจสอบใบเสร็จ**: อนุมัติหรือปฏิเสธใบเสร็จ
- **ตั้งค่าฟอร์แมท**: ปรับแต่งรูปแบบการอ่านใบเสร็จ
- **รายงานภาพรวม**: สถิติทั้งหมดของระบบ

### 📸 ระบบ OCR ขั้นสูง

- **อ่านข้อความ**: รองรับภาษาไทยและอังกฤษ
- **แยกข้อมูล**: เลขที่ใบเสร็จ, วันที่, ยอดรวม, ภาษี, รายการสินค้า
- **ตรวจสอบความถูกต้อง**: ประเมินคุณภาพข้อมูล
- **สถิติการประมวลผล**: ติดตามประสิทธิภาพ OCR

## 🚀 การติดตั้งและใช้งาน

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Environment Variables

สร้างไฟล์ `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/chokanunwood
JWT_SECRET=your-super-secret-jwt-key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
```

### 3. เริ่มต้นระบบ

```bash
# เริ่มเซิร์ฟเวอร์พัฒนา
npm run dev

# หรือสร้างแอดมินคนแรก
npm run create-admin
```

### 4. เข้าสู่ระบบ

- **URL**: http://localhost:3000
- **แอดมิน**: http://localhost:3000/admin-setup
- **ทดสอบ OCR**: http://localhost:3000/test-ocr

## 👤 ข้อมูลเข้าสู่ระบบเริ่มต้น

### แอดมินคนแรก

- **Email**: admin@chokanunwood.com
- **Password**: admin123
- **หน้าที่**: จัดการระบบทั้งหมด

### ผู้ขายทดสอบ

- **Email**: seller@example.com
- **Password**: seller123
- **หน้าที่**: จัดการข้อมูลการขาย

## 📱 วิธีการใช้งาน

### สำหรับผู้ขาย

1. **ลงทะเบียนและเข้าสู่ระบบ**

   - ไปที่ `/auth`
   - สมัครสมาชิกใหม่
   - เข้าสู่ระบบ

2. **ลงทะเบียนข้อมูลธุรกิจ**

   - ไปที่ `/seller-registration`
   - กรอกข้อมูลธุรกิจ
   - เพิ่มข้อมูลรถขนส่ง

3. **อัพโหลดใบเสร็จ**

   - ไปที่ `/dashboard` → แท็บ "อัพโหลดใบเสร็จ"
   - หรือไปที่ `/images`
   - ลากและวางไฟล์รูปภาพ

4. **ดูรายงาน**
   - ไปที่ `/dashboard` → แท็บ "รายงานสรุป"
   - ดูสถิติการขาย

### สำหรับแอดมิน

1. **เข้าสู่ระบบแอดมิน**

   - ไปที่ `/admin`
   - ใช้ข้อมูลแอดมินที่สร้างไว้

2. **จัดการผู้ใช้**

   - ดูรายการผู้ขาย
   - อนุมัติหรือปฏิเสธข้อมูล

3. **ตรวจสอบใบเสร็จ**

   - ดูรายการใบเสร็จทั้งหมด
   - อนุมัติหรือปฏิเสธใบเสร็จ

4. **ตั้งค่าระบบ**
   - ปรับแต่งรูปแบบการอ่านใบเสร็จ
   - ดูสถิติการใช้งาน

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - ลงทะเบียนผู้ใช้
- `POST /api/auth/login` - เข้าสู่ระบบ

### Sellers

- `GET /api/sellers` - ดึงข้อมูลผู้ขาย
- `PUT /api/sellers/update` - อัพเดตข้อมูลผู้ขาย

### Receipts

- `POST /api/receipts` - อัพโหลดใบเสร็จ
- `GET /api/receipts` - ดึงรายการใบเสร็จ
- `PUT /api/receipts/update` - อัพเดตสถานะใบเสร็จ

### Images & OCR

- `POST /api/images` - อัพโหลดรูปภาพและประมวลผล OCR
- `GET /api/images` - ดึงรายการรูปภาพ
- `GET /api/images/statistics` - ดึงสถิติการประมวลผล
- `POST /api/test-ocr` - ทดสอบ OCR

### Admin

- `POST /api/admin/setup` - สร้างแอดมินคนแรก
- `GET /api/admin/receipts` - ดึงใบเสร็จสำหรับแอดมิน
- `PUT /api/admin/receipts/update` - อัพเดตสถานะใบเสร็จ

## 📊 ฟีเจอร์ OCR

### รองรับภาษา

- **ภาษาไทย**: อ่านข้อความไทยได้แม่นยำ
- **ภาษาอังกฤษ**: รองรับข้อความอังกฤษ
- **ผสม**: อ่านข้อความผสมไทย-อังกฤษ

### ข้อมูลที่แยกได้

- **เลขที่ใบเสร็จ**: รูปแบบต่างๆ
- **วันที่**: รูปแบบไทยและสากล
- **ยอดรวม**: รวมภาษีและไม่รวมภาษี
- **ภาษี**: VAT และภาษีมูลค่าเพิ่ม
- **รายการสินค้า**: ชื่อ, จำนวน, ราคา, รวม
- **วิธีการชำระเงิน**: เงินสด, บัตร, โอนเงิน, QR Code

### การตรวจสอบความถูกต้อง

- **คะแนนความเชื่อมั่น**: ประเมินความแม่นยำ
- **การตรวจสอบข้อมูล**: ตรวจสอบความสมบูรณ์
- **การแจ้งปัญหา**: แสดงปัญหาที่พบ

## 🛠️ เทคโนโลยีที่ใช้

### Frontend

- **Next.js 15.5.4**: React Framework
- **TypeScript**: Type Safety
- **Tailwind CSS v4**: Styling
- **Radix UI**: UI Components
- **Lucide React**: Icons

### Backend

- **Next.js API Routes**: Server-side Logic
- **MongoDB**: Database
- **Mongoose**: ODM
- **JWT**: Authentication
- **bcryptjs**: Password Hashing

### OCR & Image Processing

- **Tesseract.js**: OCR Engine
- **Sharp**: Image Processing
- **Multer**: File Upload

## 📁 โครงสร้างโปรเจค

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── auth/              # หน้าลงทะเบียน/เข้าสู่ระบบ
│   ├── dashboard/         # แดชบอร์ดผู้ขาย
│   ├── admin/             # แดชบอร์ดแอดมิน
│   ├── images/            # หน้าจัดการรูปภาพ
│   └── test-ocr/          # หน้าทดสอบ OCR
├── components/            # React Components
│   ├── ui/               # UI Components
│   ├── SellerRegistrationForm.tsx
│   ├── ReceiptUpload.tsx
│   ├── ImageUpload.tsx
│   └── ImageList.tsx
├── lib/                  # Utilities
│   ├── mongodb.ts        # Database Connection
│   ├── auth.ts          # Authentication
│   ├── upload.ts        # File Upload
│   └── ocr.ts           # OCR Processing
├── models/              # Database Models
│   ├── User.ts
│   ├── Seller.ts
│   ├── Receipt.ts
│   └── ImageAnalysis.ts
└── types/               # TypeScript Types
    └── global.d.ts
```

## 🎯 การพัฒนาต่อ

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

## 🐛 การแก้ไขปัญหา

### ปัญหาที่พบบ่อย

1. **OCR ไม่ทำงาน**

   - ตรวจสอบว่า Tesseract.js ติดตั้งถูกต้อง
   - ตรวจสอบรูปแบบของรูปภาพ
   - ลองใช้รูปภาพที่มีคุณภาพดีขึ้น

2. **การอ่านข้อมูลไม่ถูกต้อง**

   - ปรับแต่ง patterns ใน `src/lib/ocr.ts`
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

## 📞 การติดต่อและสนับสนุน

หากมีปัญหาหรือข้อสงสัย สามารถติดต่อได้ที่:

- **Email**: support@chokanunwood.com
- **GitHub**: [Repository Link]
- **Documentation**: [Documentation Link]

## 📄 License

MIT License - ดูรายละเอียดในไฟล์ LICENSE

---

**🎉 ขอบคุณที่ใช้ระบบขายไม้ของเรา!**
