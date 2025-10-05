# คู่มือการตั้งค่า Google Cloud Document AI

## ปัญหาที่พบ

ระบบเปรียบเทียบ OCR พบข้อผิดพลาด `PERMISSION_DENIED` ในการเข้าถึง Document AI API

## สาเหตุ

Service account `chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com` ไม่มีสิทธิ์เข้าถึง Document AI API

## วิธีแก้ไข

### 1. เปิดใช้งาน Document AI API

```bash
# เปิดใช้งาน Document AI API
gcloud services enable documentai.googleapis.com --project=chonburi-baff9
```

### 2. สร้าง Document AI Processor

```bash
# สร้าง general document processor
gcloud documentai processors create \
  --location=us \
  --display-name="General Document Processor" \
  --type="GENERAL_PROCESSOR" \
  --project=chonburi-baff9
```

### 3. กำหนดสิทธิ์ให้ Service Account

```bash
# เพิ่มบทบาท Document AI User
gcloud projects add-iam-policy-binding chonburi-baff9 \
  --member="serviceAccount:chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com" \
  --role="roles/documentai.apiUser"

# เพิ่มบทบาท Document AI Editor (ถ้าต้องการสร้าง/แก้ไข processors)
gcloud projects add-iam-policy-binding chonburi-baff9 \
  --member="serviceAccount:chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com" \
  --role="roles/documentai.editor"
```

### 4. อัปเดต Processor ID

หลังจากสร้าง processor แล้ว ให้อัปเดต Processor ID ในไฟล์ `src/lib/document-ai.ts`:

```typescript
const processorId = "YOUR_ACTUAL_PROCESSOR_ID"; // แทนที่ด้วย Processor ID จริง
```

## การตรวจสอบการตั้งค่า

### 1. ตรวจสอบ API ที่เปิดใช้งาน

```bash
gcloud services list --enabled --project=chonburi-baff9 | grep documentai
```

### 2. ตรวจสอบ Processors

```bash
gcloud documentai processors list --location=us --project=chonburi-baff9
```

### 3. ตรวจสอบสิทธิ์ Service Account

```bash
gcloud projects get-iam-policy chonburi-baff9 \
  --flatten="bindings[].members" \
  --format="table(bindings.role)" \
  --filter="bindings.members:chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com"
```

## ข้อมูลที่จำเป็น

### Project Information

- **Project ID**: `chonburi-baff9`
- **Location**: `us` (หรือ `asia-southeast1`)
- **Service Account**: `chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com`

### Required APIs

- `documentai.googleapis.com` - Document AI API
- `vision.googleapis.com` - Vision API (เปิดใช้งานแล้ว)

### Required Roles

- `roles/documentai.apiUser` - สำหรับเรียกใช้ Document AI API
- `roles/documentai.editor` - สำหรับจัดการ processors (ถ้าต้องการ)

## การทดสอบ

### 1. ทดสอบการเชื่อมต่อ

```bash
# ทดสอบการเชื่อมต่อ Document AI
node -e "
const { DocumentProcessorServiceClient } = require('@google-cloud/documentai');
const client = new DocumentProcessorServiceClient({
  credentials: require('./chonburi-baff9-7eb41202a3ce.json')
});
client.listProcessors({ parent: 'projects/chonburi-baff9/locations/us' })
  .then(([processors]) => console.log('Processors:', processors.map(p => p.name)))
  .catch(console.error);
"
```

### 2. ทดสอบการประมวลผล

```bash
# ทดสอบการประมวลผลเอกสาร
node -e "
const { extractTextFromImageWithDocumentAI } = require('./src/lib/document-ai.ts');
extractTextFromImageWithDocumentAI('./test-image.jpg')
  .then(result => console.log('Result:', result))
  .catch(console.error);
"
```

## ข้อควรระวัง

### 1. ต้นทุน

- Document AI มีต้นทุนสูงกว่า Vision API
- ตรวจสอบ pricing ก่อนใช้งาน

### 2. Quotas

- Document AI มี quotas ที่จำกัด
- ตรวจสอบ quotas ใน Google Cloud Console

### 3. Regions

- เลือก region ที่เหมาะสมกับตำแหน่งของคุณ
- `us` สำหรับสหรัฐอเมริกา
- `asia-southeast1` สำหรับเอเชียตะวันออกเฉียงใต้

## การแก้ไขปัญหาเพิ่มเติม

### 1. หากยังมีปัญหา PERMISSION_DENIED

```bash
# ตรวจสอบว่า service account มีสิทธิ์หรือไม่
gcloud projects get-iam-policy chonburi-baff9 \
  --flatten="bindings[].members" \
  --format="table(bindings.role)" \
  --filter="bindings.members:chokanun-cloud-vision@chonburi-baff9.iam.gserviceaccount.com"
```

### 2. หากไม่พบ Processor

```bash
# สร้าง processor ใหม่
gcloud documentai processors create \
  --location=us \
  --display-name="General Document Processor" \
  --type="GENERAL_PROCESSOR" \
  --project=chonburi-baff9
```

### 3. หาก API ไม่เปิดใช้งาน

```bash
# เปิดใช้งาน API
gcloud services enable documentai.googleapis.com --project=chonburi-baff9
```

## สรุป

ระบบเปรียบเทียบ OCR จะทำงานได้เต็มรูปแบบเมื่อ:

1. Document AI API เปิดใช้งาน
2. มี Processor ที่ใช้งานได้
3. Service Account มีสิทธิ์ที่เหมาะสม
4. Processor ID ถูกต้อง

หากไม่สามารถตั้งค่า Document AI ได้ ระบบจะใช้ Vision API เป็นหลักและแสดง mock data สำหรับ Document AI
