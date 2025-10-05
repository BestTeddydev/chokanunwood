import mongoose, { Schema, Document } from 'mongoose';

export interface IWoodPurchase extends Document {
  _id: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId; // อ้างอิงถึง WoodSeller
  // ข้อมูลเวลา
  timeIn: Date; // เวลารถเข้า
  timeOut: Date; // เวลารถออก
  // ข้อมูลน้ำหนัก
  receiptNumber: string; // เลขที่ชั่งน้ำหนัก
  weightIn: number; // น้ำหนักเข้า
  weightOut: number; // น้ำหนักออก
  netWeight: number; // น้ำหนักสุทธิ
  deductWeight: number; // หักน้ำหนัก
  // ข้อมูลการเงิน
  price: number; // ราคา
  deductMoney: number; // หักเงิน
  balance: number; // คงเหลือ
  // ข้อมูลสินค้า
  productType: 'ไม้ฟืนเบญ' | 'ไม้เมตรเบญ' | 'ไม้ฟืนยูคา' | 'ไม้เมตรยูตา' | 'ไม้เข็ม'; // ประเภทสินค้า
  // ข้อมูลเพิ่มเติม
  notes?: string; // หมายเหตุ
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const WoodPurchaseSchema = new Schema<IWoodPurchase>({
  sellerId: { type: Schema.Types.ObjectId, ref: 'WoodSeller', required: true },
  timeIn: { type: Date, required: true },
  timeOut: { type: Date, required: true },
  receiptNumber: { type: String, required: true },
  weightIn: { type: Number, required: true },
  weightOut: { type: Number, required: true },
  netWeight: { type: Number, required: true },
  deductWeight: { type: Number, default: 0 },
  price: { type: Number, required: true },
  deductMoney: { type: Number, default: 0 },
  balance: { type: Number, required: true },
  productType: { type: String, required: true, enum: ['ไม้ฟืนเบญ', 'ไม้เมตรเบญ', 'ไม้ฟืนยูคา', 'ไม้เมตรยูตา', 'ไม้เข็ม'] },
  notes: { type: String },
  status: { type: String, enum: ['pending', 'completed', 'cancelled'], default: 'pending' }
}, {
  timestamps: true
});

// สร้าง index สำหรับค้นหา
WoodPurchaseSchema.index({ sellerId: 1 });
WoodPurchaseSchema.index({ receiptNumber: 1 });
WoodPurchaseSchema.index({ productType: 1 });
WoodPurchaseSchema.index({ createdAt: -1 });

export const WoodPurchase = mongoose.models.WoodPurchase || mongoose.model<IWoodPurchase>('WoodPurchase', WoodPurchaseSchema);
