# 🚀 คู่มือการ Deploy บน Vercel

## 🚨 ปัญหาที่พบ

```
Error: Please define the MONGODB_URI environment variable inside .env.local
```

## 🔍 สาเหตุของปัญหา

Vercel ไม่สามารถเข้าถึง environment variables ที่กำหนดใน `.env.local` ได้ ต้องตั้งค่าใน Vercel Dashboard

## ✅ วิธีแก้ไข

### 1. เข้าสู่ Vercel Dashboard

1. ไปที่ [vercel.com](https://vercel.com)
2. เข้าสู่ระบบด้วย GitHub account
3. เลือกโปรเจ็ค `chokanunwood`

### 2. ตั้งค่า Environment Variables

1. ไปที่ **Settings** → **Environment Variables**
2. เพิ่มตัวแปรต่อไปนี้:

#### ตัวแปรที่จำเป็น:

```bash
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chokanunwood?retryWrites=true&w=majority

# Google Cloud Document AI
GOOGLE_APPLICATION_CREDENTIALS={"type":"service_account","project_id":"your-project-id",...}

# Next.js
NEXTAUTH_SECRET=your-random-secret-key
NEXTAUTH_URL=https://your-app.vercel.app
```

### 3. ตัวอย่างการตั้งค่า

#### MongoDB Atlas (แนะนำ)

```bash
MONGODB_URI=mongodb+srv://chokanunwood:your-password@cluster0.abcde.mongodb.net/chokanunwood?retryWrites=true&w=majority
```

#### Google Cloud Document AI

```bash
GOOGLE_APPLICATION_CREDENTIALS={"type":"service_account","project_id":"chokanunwood","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...","client_id":"...","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"..."}
```

#### NextAuth Secret

```bash
NEXTAUTH_SECRET=your-super-secret-key-at-least-32-characters-long
```

#### NextAuth URL

```bash
NEXTAUTH_URL=https://chokanunwood.vercel.app
```

## 🔧 การตั้งค่า MongoDB Atlas

### 1. สร้าง MongoDB Atlas Account

1. ไปที่ [mongodb.com/atlas](https://mongodb.com/atlas)
2. สร้าง account ใหม่
3. สร้าง cluster ใหม่ (เลือก Free tier)

### 2. ตั้งค่า Database Access

1. ไปที่ **Database Access**
2. คลิก **Add New Database User**
3. ตั้งค่า:
   - **Username**: `chokanunwood`
   - **Password**: สร้างรหัสผ่านที่แข็งแกร่ง
   - **Database User Privileges**: `Read and write to any database`

### 3. ตั้งค่า Network Access

1. ไปที่ **Network Access**
2. คลิก **Add IP Address**
3. เลือก **Allow access from anywhere** (0.0.0.0/0)

### 4. รับ Connection String

1. ไปที่ **Clusters**
2. คลิก **Connect**
3. เลือก **Connect your application**
4. คัดลอก connection string
5. แทนที่ `<password>` ด้วยรหัสผ่านที่สร้าง

## 🔧 การตั้งค่า Google Cloud Document AI

### 1. สร้าง Service Account

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com)
2. เลือกโปรเจ็ค
3. ไปที่ **IAM & Admin** → **Service Accounts**
4. คลิก **Create Service Account**
5. ตั้งค่า:
   - **Name**: `chokanunwood-document-ai`
   - **Description**: `Service account for Document AI`

### 2. กำหนด Role

1. เพิ่ม role:
   - **Document AI API User**
   - **Storage Object Viewer** (ถ้าใช้ Cloud Storage)

### 3. สร้าง Key

1. คลิก **Keys** tab
2. คลิก **Add Key** → **Create new key**
3. เลือก **JSON**
4. ดาวน์โหลดไฟล์ JSON

### 4. แปลงเป็น Environment Variable

1. เปิดไฟล์ JSON ที่ดาวน์โหลด
2. คัดลอกเนื้อหาทั้งหมด
3. แปลงเป็น single line (ลบ newlines)
4. วางใน Vercel Environment Variables

## 🔧 การตั้งค่า NextAuth

### 1. สร้าง Secret Key

```bash
# สร้าง random secret key
openssl rand -base64 32
```

### 2. ตั้งค่า URL

```bash
# สำหรับ production
NEXTAUTH_URL=https://your-app.vercel.app

# สำหรับ development
NEXTAUTH_URL=http://localhost:3000
```

## 📋 Checklist การ Deploy

### ก่อน Deploy:

- [ ] สร้าง MongoDB Atlas cluster
- [ ] ตั้งค่า Database Access
- [ ] ตั้งค่า Network Access
- [ ] สร้าง Google Cloud Service Account
- [ ] กำหนด Document AI permissions
- [ ] สร้าง NextAuth secret

### ใน Vercel Dashboard:

- [ ] เพิ่ม `MONGODB_URI`
- [ ] เพิ่ม `GOOGLE_APPLICATION_CREDENTIALS`
- [ ] เพิ่ม `NEXTAUTH_SECRET`
- [ ] เพิ่ม `NEXTAUTH_URL`

### หลัง Deploy:

- [ ] ทดสอบการเชื่อมต่อฐานข้อมูล
- [ ] ทดสอบ Document AI
- [ ] ทดสอบการเข้าสู่ระบบ
- [ ] ทดสอบการสร้างผู้ใช้

## 🚨 Troubleshooting

### MongoDB Connection Error

```bash
# ตรวจสอบ connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# ตรวจสอบ network access
# ต้องอนุญาต 0.0.0.0/0 ใน MongoDB Atlas
```

### Google Cloud Error

```bash
# ตรวจสอบ service account permissions
# ต้องมี Document AI API User role

# ตรวจสอบ JSON format
# ต้องเป็น single line ไม่มี newlines
```

### NextAuth Error

```bash
# ตรวจสอบ secret key
# ต้องมีความยาวอย่างน้อย 32 characters

# ตรวจสอบ URL
# ต้องตรงกับ domain ที่ deploy
```

## 📚 Resources

### MongoDB Atlas

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Connection String Format](https://docs.atlas.mongodb.com/driver-connection/)

### Google Cloud Document AI

- [Document AI Documentation](https://cloud.google.com/document-ai/docs)
- [Service Account Setup](https://cloud.google.com/iam/docs/service-accounts)

### Vercel

- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Next.js on Vercel](https://vercel.com/docs/concepts/nextjs)

## 🎉 สรุป

### ขั้นตอนการแก้ไข:

1. **ตั้งค่า MongoDB Atlas**: สร้าง cluster และ database access
2. **ตั้งค่า Google Cloud**: สร้าง service account และ permissions
3. **ตั้งค่า Vercel**: เพิ่ม environment variables
4. **Redeploy**: deploy ใหม่เพื่อใช้ environment variables

### ผลลัพธ์:

- ✅ **MongoDB Connection**: เชื่อมต่อฐานข้อมูลได้
- ✅ **Document AI**: ใช้งาน OCR ได้
- ✅ **Authentication**: เข้าสู่ระบบได้
- ✅ **Production Ready**: พร้อมใช้งานจริง

ระบบพร้อมใช้งานบน Vercel! 🚀
