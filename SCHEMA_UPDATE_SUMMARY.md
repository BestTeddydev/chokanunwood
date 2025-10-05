# การอัปเดต Schema ของ WoodPurchase

## สรุปการเปลี่ยนแปลง

ได้อัปเดต schema ของ `WoodPurchase` โดยลบฟิลด์ที่ไม่ต้องการและเพิ่มฟิลด์ใหม่

## การเปลี่ยนแปลงใน Schema

### ฟิลด์ที่ลบออก

- ❌ `remainingWeight` - น้ำหนักคงเหลือ
- ❌ `amount` - เป็นเงิน

### ฟิลด์ที่เพิ่มเข้ามา

- ✅ `productType` - ประเภทสินค้า (required)

### ฟิลด์ที่เปลี่ยนชื่อ

- 🔄 `ocrData` → `documentAIData` - ข้อมูลจาก Document AI

## ไฟล์ที่เปลี่ยนแปลง

### 1. Model Schema

**ไฟล์**: `/src/models/WoodPurchase.ts`

#### Interface Changes

```typescript
// เดิม
export interface IWoodPurchase extends Document {
  // ...
  remainingWeight: number; // น้ำหนักคงเหลือ
  amount: number; // เป็นเงิน
  ocrData?: any; // ข้อมูลจาก OCR
  // ...
}

// ใหม่
export interface IWoodPurchase extends Document {
  // ...
  productType: string; // ประเภทสินค้า
  documentAIData?: any; // ข้อมูลจาก Document AI
  // ...
}
```

#### Schema Changes

```typescript
// เดิม
const WoodPurchaseSchema = new Schema<IWoodPurchase>({
  // ...
  remainingWeight: { type: Number, required: true },
  amount: { type: Number, required: true },
  ocrData: { type: Schema.Types.Mixed },
  // ...
});

// ใหม่
const WoodPurchaseSchema = new Schema<IWoodPurchase>({
  // ...
  productType: { type: String, required: true },
  documentAIData: { type: Schema.Types.Mixed },
  // ...
});
```

#### Index Changes

```typescript
// เพิ่ม index สำหรับ productType
WoodPurchaseSchema.index({ productType: 1 });
```

### 2. API Routes

#### `/src/app/api/wood-purchases/route.ts`

- **ลบ**: `remainingWeight`, `amount` จาก request body
- **เพิ่ม**: `productType` ใน request body
- **เปลี่ยน**: `ocrData` → `documentAIData`
- **อัปเดต**: validation logic

#### `/src/app/api/purchase-statistics/route.ts`

- **เปลี่ยน**: `amount` → `balance` ในการคำนวณสถิติ
- **เพิ่ม**: `productTypeStats` สำหรับสถิติประเภทสินค้า

### 3. Frontend

#### `/src/app/wood-purchase/page.tsx`

- **ลบ**: `remainingWeight`, `amount` จาก form state
- **เพิ่ม**: `productType` ใน form state
- **อัปเดต**: form validation
- **อัปเดต**: UI fields
- **อัปเดต**: Document AI data mapping

## ผลกระทบของการเปลี่ยนแปลง

### 1. ข้อมูลที่เก็บ

- **ลดลง**: ฟิลด์ที่ไม่จำเป็น (`remainingWeight`, `amount`)
- **เพิ่มขึ้น**: ข้อมูลประเภทสินค้า (`productType`)
- **ปรับปรุง**: ข้อมูลจาก Document AI แทน OCR

### 2. การคำนวณสถิติ

- **เปลี่ยน**: ใช้ `balance` แทน `amount` ในการคำนวณยอดรวม
- **เพิ่ม**: สถิติประเภทสินค้า
- **ปรับปรุง**: การแสดงผลใน dashboard

### 3. การใช้งาน

- **ง่ายขึ้น**: ลดฟิลด์ที่ไม่จำเป็น
- **ครบถ้วน**: มีข้อมูลประเภทสินค้า
- **แม่นยำ**: ใช้ Document AI แทน OCR

## การ Migration

### สำหรับข้อมูลเก่า

หากมีข้อมูลเก่าในฐานข้อมูลที่ใช้ schema เดิม:

1. **Backup**: สำรองข้อมูลก่อน migration
2. **Migration Script**: สร้าง script เพื่อแปลงข้อมูล
3. **Validation**: ตรวจสอบข้อมูลหลัง migration

### Migration Script Example

```javascript
// ตัวอย่าง migration script
db.woodpurchases.updateMany(
  { remainingWeight: { $exists: true } },
  { $unset: { remainingWeight: 1, amount: 1 } }
);

db.woodpurchases.updateMany(
  { productType: { $exists: false } },
  { $set: { productType: "ไม่ระบุ" } }
);

db.woodpurchases.updateMany(
  { ocrData: { $exists: true } },
  { $rename: { ocrData: "documentAIData" } }
);
```

## การทดสอบ

### 1. Schema Validation

- ✅ Interface ถูกต้อง
- ✅ Schema ถูกต้อง
- ✅ Index ถูกต้อง

### 2. API Testing

- ✅ POST /api/wood-purchases
- ✅ GET /api/wood-purchases
- ✅ GET /api/purchase-statistics

### 3. Frontend Testing

- ✅ Form validation
- ✅ Document AI integration
- ✅ Data submission

## สรุป

การอัปเดต schema ทำให้:

1. **ลดความซับซ้อน**: ลบฟิลด์ที่ไม่จำเป็น
2. **เพิ่มข้อมูล**: เพิ่มประเภทสินค้า
3. **ปรับปรุง**: ใช้ Document AI แทน OCR
4. **เพิ่มประสิทธิภาพ**: มี index สำหรับค้นหา

Schema ใหม่พร้อมใช้งานและรองรับการทำงานของระบบได้อย่างมีประสิทธิภาพ!
