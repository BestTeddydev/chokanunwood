import mongoose, { Schema, Document } from 'mongoose';

export interface ISeller extends Document {
  _id: mongoose.Types.ObjectId;
  businessName: string;
  businessLicense?: string;
  taxId?: string;
  vehicles: IVehicle[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IVehicle {
  licensePlate: string;
  vehicleType: string;
  brand?: string;
  model?: string;
  year?: number;
  capacity?: string;
}

const VehicleSchema = new Schema<IVehicle>({
  licensePlate: { type: String, required: true },
  vehicleType: { type: String, required: true },
  brand: { type: String },
  model: { type: String },
  year: { type: Number },
  capacity: { type: String }
});

const SellerSchema = new Schema<ISeller>({
  businessName: { type: String, required: true },
  businessLicense: { type: String },
  taxId: { type: String },
  vehicles: [VehicleSchema],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

export const Seller = mongoose.models.Seller || mongoose.model<ISeller>('Seller', SellerSchema);
