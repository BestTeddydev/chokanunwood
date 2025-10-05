import mongoose, { Schema, Document } from 'mongoose';

export interface IWoodSeller extends Document {
  _id: mongoose.Types.ObjectId;
  name: string; // ชื่อ
  idCard: string; // รหัสบัตรประชาชน
  licensePlate: string; // ทะเบียนรถ
  phone?: string; // เบอร์โทร
  address?: string; // ที่อยู่
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WoodSellerSchema = new Schema<IWoodSeller>({
  name: { type: String, required: true },
  idCard: { type: String, required: true, unique: true },
  licensePlate: { type: String, required: true, unique: true },
  phone: { type: String },
  address: { type: String },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// สร้าง index สำหรับค้นหาด้วยทะเบียนรถ
WoodSellerSchema.index({ licensePlate: 1 });

export const WoodSeller = mongoose.models.WoodSeller || mongoose.model<IWoodSeller>('WoodSeller', WoodSellerSchema);
