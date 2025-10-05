# ระบบขายไม้ (Wood Sales Management System)

ระบบจัดการการขายไม้ที่ครบครัน พร้อมระบบ OCR สำหรับอ่านใบเสร็จและการสรุปรายรับ-รายจ่ายอัตโนมัติ

## ฟีเจอร์หลัก

### สำหรับผู้ขาย
- ลงทะเบียนข้อมูลธุรกิจและรถ
- อัพโหลดใบเสร็จรับเงิน
- ดูสรุปรายรับ-รายจ่าย
- จัดการข้อมูลส่วนตัว

### สำหรับแอดมิน
- ตรวจสอบและอนุมัติใบเสร็จ
- ตั้งค่าฟอร์แมทใบเสร็จ
- ดูรายงานสรุปทั้งหมด
- จัดการผู้ใช้และผู้ขาย

### ฟีเจอร์พิเศษ
- **OCR อัตโนมัติ**: อ่านข้อความจากใบเสร็จอัตโนมัติด้วยเทคโนโลยี Tesseract.js
- **รายงานสรุป**: สรุปรายรับ-รายจ่ายอัตโนมัติจากข้อมูลใบเสร็จ
- **ตั้งค่าฟอร์แมท**: ปรับแต่งรูปแบบการอ่านใบเสร็จตามความต้องการ

## เทคโนโลยีที่ใช้

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT, bcryptjs
- **OCR**: Tesseract.js
- **Image Processing**: Sharp

## การติดตั้ง

### ข้อกำหนดเบื้องต้น
- Node.js 18+ 
- MongoDB
- npm หรือ yarn

### ขั้นตอนการติดตั้ง

1. **Clone โปรเจค**
```bash
git clone <repository-url>
cd chokanunwood
```

2. **ติดตั้ง dependencies**
```bash
npm install
```

3. **ตั้งค่า Environment Variables**
สร้างไฟล์ `.env.local` และเพิ่มตัวแปรต่อไปนี้:
```env
MONGODB_URI=mongodb://localhost:27017/chokanunwood
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
JWT_SECRET=your-jwt-secret-here
```

4. **รันโปรเจค**
```bash
npm run dev
```

5. **เปิดเบราว์เซอร์**
ไปที่ `http://localhost:3000`

## โครงสร้างโปรเจค

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # Authentication APIs
│   │   ├── sellers/       # Seller management APIs
│   │   ├── receipts/      # Receipt management APIs
│   │   ├── admin/         # Admin APIs
│   │   └── reports/       # Report APIs
│   ├── auth/              # Authentication pages
│   ├── admin/             # Admin dashboard
│   ├── dashboard/         # Seller dashboard
│   └── seller-registration/ # Seller registration
├── components/            # React components
│   ├── ui/               # UI components
│   ├── SellerRegistrationForm.tsx
│   ├── ReceiptUpload.tsx
│   ├── ReceiptList.tsx
│   ├── ReceiptFormatManager.tsx
│   └── SummaryReport.tsx
├── lib/                   # Utility functions
│   ├── mongodb.ts         # Database connection
│   ├── auth.ts           # Authentication utilities
│   ├── cookies.ts        # Cookie management
│   └── utils.ts          # General utilities
├── models/                # MongoDB models
│   ├── User.ts
│   ├── Seller.ts
│   ├── Receipt.ts
│   └── ReceiptFormat.ts
├── types/                 # TypeScript types
└── config/               # Configuration files
```

## การใช้งาน

### สำหรับผู้ขาย

1. **ลงทะเบียน**: ไปที่ `/auth` เพื่อสร้างบัญชีใหม่
2. **ลงทะเบียนผู้ขาย**: ไปที่ `/seller-registration` เพื่อกรอกข้อมูลธุรกิจและรถ
3. **อัพโหลดใบเสร็จ**: ใช้ฟีเจอร์อัพโหลดในแดชบอร์ด
4. **ดูรายงาน**: ตรวจสอบสรุปรายรับ-รายจ่ายในแท็บรายงาน

### สำหรับแอดมิน

1. **เข้าสู่ระบบ**: ใช้บัญชีแอดมินเข้าสู่ระบบ
2. **ตรวจสอบใบเสร็จ**: อนุมัติหรือปฏิเสธใบเสร็จที่รอตรวจสอบ
3. **ตั้งค่าฟอร์แมท**: ปรับแต่งรูปแบบการอ่านใบเสร็จ
4. **ดูรายงาน**: ตรวจสอบรายงานสรุปทั้งหมด

## API Documentation

### Authentication
- `POST /api/auth/register` - ลงทะเบียนผู้ใช้ใหม่
- `POST /api/auth/login` - เข้าสู่ระบบ

### Sellers
- `GET /api/sellers` - ดึงข้อมูลผู้ขาย
- `POST /api/sellers` - ลงทะเบียนผู้ขาย
- `PUT /api/sellers/update` - อัพเดตข้อมูลผู้ขาย

### Receipts
- `GET /api/receipts` - ดึงรายการใบเสร็จ
- `POST /api/receipts` - อัพโหลดใบเสร็จใหม่

### Admin
- `GET /api/admin/receipts` - ดึงรายการใบเสร็จสำหรับแอดมิน
- `PUT /api/admin/receipts/update` - อัพเดตสถานะใบเสร็จ
- `GET /api/admin/receipt-formats` - ดึงฟอร์แมทใบเสร็จ
- `POST /api/admin/receipt-formats` - สร้างฟอร์แมทใหม่

### Reports
- `GET /api/reports/summary` - ดึงรายงานสรุป

## การพัฒนาต่อ

### ฟีเจอร์ที่สามารถเพิ่มได้
- การแจ้งเตือนแบบ real-time
- การส่งออกรายงานเป็น PDF/Excel
- ระบบการชำระเงินออนไลน์
- Mobile app
- การวิเคราะห์ข้อมูลขั้นสูง

### การปรับปรุงประสิทธิภาพ
- การ cache ข้อมูล
- การ optimize การประมวลผล OCR
- การใช้ CDN สำหรับรูปภาพ
- การ implement pagination

## การแก้ไขปัญหา

### ปัญหาที่พบบ่อย

1. **MongoDB connection error**
   - ตรวจสอบว่า MongoDB กำลังทำงานอยู่
   - ตรวจสอบ MONGODB_URI ใน .env.local

2. **OCR ไม่ทำงาน**
   - ตรวจสอบว่า Tesseract.js ติดตั้งถูกต้อง
   - ตรวจสอบรูปแบบของรูปภาพที่อัพโหลด

3. **Authentication error**
   - ตรวจสอบ JWT_SECRET ใน .env.local
   - ล้าง localStorage และลองเข้าสู่ระบบใหม่

## License

MIT License

## ผู้พัฒนา

พัฒนาโดย AI Assistant สำหรับระบบจัดการขายไม้