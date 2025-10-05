import mongoose, { Schema, Document } from 'mongoose';

export interface IReceipt extends Document {
  _id: string;
  sellerId: mongoose.Types.ObjectId;
  receiptNumber: string;
  receiptImage: string;
  imagePath?: string; // path ของไฟล์จริง
  extractedText: string;
  parsedData: IParsedWeightData;
  totalAmount: number;
  date: Date;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  confidence?: number; // ความเชื่อมั่นของ OCR
  // ข้อมูลเพิ่มเติม
  companyName?: string;
  licensePlate?: string;
  customerName?: string;
  vehicleType?: string;
  driverName?: string;
  productName?: string;
  location?: string;
  operator?: string;
  paymentMethod?: string;
  pricePerKg?: number;
  grossWeight?: number;
  tareWeight?: number;
  netWeight?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IParsedWeightData {
  receiptNumber?: string;
  date?: string;
  time?: string;
  licensePlate?: string;
  companyName?: string;
  customerName?: string;
  customerAddress?: string;
  vehicleType?: string;
  driverName?: string;
  // ข้อมูลน้ำหนัก
  weightIn?: number;
  weightOut?: number;
  netWeight?: number;
  tareWeight?: number;
  grossWeight?: number;
  deductWeight?: number;
  remainingWeight?: number;
  // ข้อมูลสินค้า
  productName?: string;
  productType?: string;
  // ข้อมูลการชำระเงิน
  pricePerKg?: number;
  totalAmount?: number;
  amount?: number;
  remaining?: number;
  paymentMethod?: string;
  // ข้อมูลเพิ่มเติม
  location?: string;
  operator?: string;
  notes?: string;
  confidence: number;
}

export interface IReceiptItem {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

const ReceiptItemSchema = new Schema<IReceiptItem>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  total: { type: Number, required: true }
});

const ParsedWeightDataSchema = new Schema<IParsedWeightData>({
  receiptNumber: { type: String },
  date: { type: String },
  time: { type: String },
  licensePlate: { type: String },
  companyName: { type: String },
  customerName: { type: String },
  customerAddress: { type: String },
  vehicleType: { type: String },
  driverName: { type: String },
  // ข้อมูลน้ำหนัก
  weightIn: { type: Number },
  weightOut: { type: Number },
  netWeight: { type: Number },
  tareWeight: { type: Number },
  grossWeight: { type: Number },
  deductWeight: { type: Number },
  remainingWeight: { type: Number },
  // ข้อมูลสินค้า
  productName: { type: String },
  productType: { type: String },
  // ข้อมูลการชำระเงิน
  pricePerKg: { type: Number },
  totalAmount: { type: Number },
  amount: { type: Number },
  remaining: { type: Number },
  paymentMethod: { type: String },
  // ข้อมูลเพิ่มเติม
  location: { type: String },
  operator: { type: String },
  notes: { type: String },
  confidence: { type: Number, required: true }
});

const ReceiptSchema = new Schema<IReceipt>({
  sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
  receiptNumber: { type: String, required: true },
  receiptImage: { type: String, required: true },
  imagePath: { type: String },
  extractedText: { type: String, required: true },
  parsedData: ParsedWeightDataSchema,
  totalAmount: { type: Number, required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNotes: { type: String },
  confidence: { type: Number },
  // ข้อมูลเพิ่มเติม
  companyName: { type: String },
  licensePlate: { type: String },
  customerName: { type: String },
  vehicleType: { type: String },
  driverName: { type: String },
  productName: { type: String },
  location: { type: String },
  operator: { type: String },
  paymentMethod: { type: String },
  pricePerKg: { type: Number },
  grossWeight: { type: Number },
  tareWeight: { type: Number },
  netWeight: { type: Number },
  deductWeight: { type: Number },
  remainingWeight: { type: Number },
  amount: { type: Number },
  remaining: { type: Number },
  notes: { type: String }
}, {
  timestamps: true
});

export const Receipt = mongoose.models.Receipt || mongoose.model<IReceipt>('Receipt', ReceiptSchema);
