# การตั้งค่า Google Vision API

## 1. สร้าง Google Cloud Project

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. สร้างโปรเจคใหม่หรือเลือกโปรเจคที่มีอยู่
3. เปิดใช้งาน Vision API:
   - ไปที่ "APIs & Services" > "Library"
   - ค้นหา "Vision API"
   - คลิก "Enable"

## 2. สร้าง Service Account

1. ไปที่ "IAM & Admin" > "Service Accounts"
2. คลิก "Create Service Account"
3. ใส่ชื่อและคำอธิบาย
4. กำหนด Role: "Cloud Vision API User"
5. คลิก "Done"

## 3. สร้าง Key สำหรับ Service Account

1. คลิกที่ Service Account ที่สร้างไว้
2. ไปที่แท็บ "Keys"
3. คลิก "Add Key" > "Create new key"
4. เลือก "JSON" และคลิก "Create"
5. ไฟล์ JSON จะถูกดาวน์โหลด

## 4. ตั้งค่า Environment Variables

### วิธีที่ 1: ใช้ Service Account Key File

```bash
export GOOGLE_APPLICATION_CREDENTIALS="path/to/your/service-account-key.json"
```

### วิธีที่ 2: ใช้ Application Default Credentials (ADC)

```bash
gcloud auth application-default login
```

### วิธีที่ 3: ใช้ API Key (สำหรับการทดสอบ)

```bash
export GOOGLE_VISION_API_KEY="your-api-key-here"
```

## 5. ตั้งค่าในไฟล์ .env

สร้างไฟล์ `.env` ในโฟลเดอร์โปรเจค:

```env
GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
# หรือ
GOOGLE_VISION_API_KEY=your-api-key-here
```

## 6. การใช้งาน

ระบบจะใช้ Google Vision API แทน Tesseract.js โดยอัตโนมัติ

### ข้อดีของ Google Vision API:

- ความแม่นยำสูงกว่า Tesseract.js
- รองรับภาษาไทยได้ดี
- ประมวลผลเร็ว
- มี API ที่เสถียร

### ข้อเสีย:

- ต้องมีบัญชี Google Cloud
- มีค่าใช้จ่าย (แต่มี free tier)
- ต้องมีอินเทอร์เน็ต

## 7. การทดสอบ

1. อัปโหลดรูปภาพใบชั่งน้ำหนัก
2. ระบบจะใช้ Google Vision API อ่านข้อความ
3. ตรวจสอบผลลัพธ์ใน console

## 8. Troubleshooting

### Error: "The caller does not have permission"

- ตรวจสอบว่า Service Account มี Role "Cloud Vision API User"
- ตรวจสอบว่า Vision API ถูกเปิดใช้งานแล้ว

### Error: "Could not load the default credentials"

- ตรวจสอบว่า GOOGLE_APPLICATION_CREDENTIALS ถูกตั้งค่าถูกต้อง
- หรือรัน `gcloud auth application-default login`

### Error: "API key not valid"

- ตรวจสอบว่า API key ถูกต้อง
- ตรวจสอบว่า API key มีสิทธิ์ใช้งาน Vision API
