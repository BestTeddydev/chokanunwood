# Document AI Entity Parsing Update

## สรุปการอัปเดต

ได้อัปเดต Document AI ให้รองรับการดึงข้อมูลจาก entities ที่ระบุทั้งหมดแล้ว

## Entities ที่รองรับ

### Entities หลักที่ระบุ

- ✅ `balance` - ยอดคงเหลือ
- ✅ `datetime_in` - เวลารถเข้า (แปลงเป็น datetime-local format)
- ✅ `datetime_out` - เวลารถออก (แปลงเป็น datetime-local format)
- ✅ `deduction` - หักเงิน
- ✅ `license` - ทะเบียนรถ (แปลงเป็นตัวพิมพ์ใหญ่)
- ✅ `price` - ราคา
- ✅ `receipt_number` - เลขที่ใบเสร็จ
- ✅ `total` - ยอดรวม
- ✅ `weight_gross` - น้ำหนักรวม
- ✅ `weight_in` - น้ำหนักเข้า
- ✅ `weight_out` - น้ำหนักออก
- ✅ `weight_net` - น้ำหนักสุทธิ
- ✅ `weight_tare` - น้ำหนักรถเปล่า

### Entities เพิ่มเติมที่รองรับ

- `date` - วันที่
- `time` - เวลา
- `amount` - จำนวนเงิน
- `pen` - เป็นเงิน
- `hak` - หัก
- `remaining` - คงเหลือ
- `remaining_weight` - น้ำหนักคงเหลือ
- `deduct_weight` - หักน้ำหนัก
- `price_per_kg` - ราคาต่อกิโล
- `company_name` - ชื่อบริษัท
- `customer_name` - ชื่อลูกค้า
- `customer_address` - ที่อยู่ลูกค้า
- `vehicle_type` - ประเภทรถ
- `driver_name` - ชื่อคนขับ
- `product_name` - ชื่อสินค้า
- `product_type` - ประเภทสินค้า
- `payment_method` - วิธีการชำระเงิน
- `location` - สถานที่
- `operator` - ผู้ปฏิบัติการ
- `notes` - หมายเหตุ

## การทำงาน

### 1. Entity Processing

- ดึง entities จาก Document AI response
- แปลงข้อมูลตาม entity type
- จัดการข้อมูลวันที่/เวลาให้เป็น format ที่เหมาะสม

### 2. Data Conversion

- **datetime_in/out**: แปลงจาก `DD/MM/YYYY.HH:mm:ss` เป็น `YYYY-MM-DDTHH:mm`
- **license**: แปลงเป็นตัวพิมพ์ใหญ่
- **numeric values**: แปลงเป็นตัวเลขด้วย `parseFloat()`

### 3. Fallback Mechanism

- หาก Document AI ไม่ทำงาน จะใช้ regex parsing แทน
- รองรับการทำงานในกรณีที่ไม่มี entities

## ตัวอย่างการทำงาน

```typescript
// Input entities จาก Document AI
const entities = [
  { type: "receipt_number", value: "RCP-2024-001", confidence: 0.95 },
  { type: "license", value: "กข-1234", confidence: 0.8 },
  { type: "datetime_in", value: "15/12/2024.08:30:15", confidence: 0.88 },
  { type: "datetime_out", value: "15/12/2024.10:45:30", confidence: 0.87 },
  { type: "weight_in", value: "1500.50", confidence: 0.88 },
  { type: "weight_out", value: "1200.25", confidence: 0.87 },
  { type: "weight_net", value: "300.25", confidence: 0.9 },
  { type: "weight_gross", value: "1500.50", confidence: 0.88 },
  { type: "weight_tare", value: "1200.25", confidence: 0.87 },
  { type: "price", value: "25.50", confidence: 0.85 },
  { type: "total", value: "856.00", confidence: 0.92 },
  { type: "balance", value: "7656.25", confidence: 0.9 },
  { type: "deduction", value: "100.00", confidence: 0.8 },
];

// Output parsed data
const parsedData = {
  receiptNumber: "RCP-2024-001",
  licensePlate: "กข-1234",
  dateTimeIn: "2024-12-15T08:30",
  dateTimeOut: "2024-12-15T10:45",
  weightIn: 1500.5,
  weightOut: 1200.25,
  netWeight: 300.25,
  grossWeight: 1500.5,
  tareWeight: 1200.25,
  price: 25.5,
  totalAmount: 856,
  balance: 7656.25,
  deductMoney: 100,
  confidence: 85.5,
};
```

## การใช้งาน

### ในระบบซื้อไม้

1. อัปโหลดรูปภาพใบชั่งน้ำหนัก
2. Document AI จะประมวลผลและดึง entities
3. ระบบจะแปลง entities เป็นข้อมูลการซื้อไม้
4. ข้อมูลจะถูกกรอกในฟอร์มอัตโนมัติ

### ในระบบเปรียบเทียบ OCR

1. อัปโหลดรูปภาพเพื่อเปรียบเทียบ
2. Document AI จะแสดง entities ที่พบ
3. เปรียบเทียบผลลัพธ์กับ Vision API

## ข้อดี

1. **ความแม่นยำ**: Document AI อ่านข้อมูลได้แม่นยำกว่า
2. **ครบถ้วน**: รองรับ entities ครบตามที่ระบุ
3. **ยืดหยุ่น**: รองรับ entities เพิ่มเติม
4. **Fallback**: มีระบบสำรองหาก Document AI ไม่ทำงาน
5. **Debugging**: มี logging เพื่อตรวจสอบการทำงาน

## การทดสอบ

✅ ทดสอบการดึง entities จาก Document AI
✅ ทดสอบการแปลงข้อมูลตาม entity type
✅ ทดสอบการแปลงวันที่/เวลา
✅ ทดสอบการแปลงตัวเลข
✅ ทดสอบการแปลงทะเบียนรถเป็นตัวพิมพ์ใหญ่
✅ ทดสอบ fallback mechanism

## สรุป

Document AI ได้รับการอัปเดตให้รองรับการดึงข้อมูลจาก entities ที่ระบุทั้งหมดแล้ว พร้อมกับ entities เพิ่มเติมเพื่อการดึงข้อมูลที่ครบถ้วน ระบบพร้อมใช้งานในระบบซื้อไม้และระบบเปรียบเทียบ OCR
