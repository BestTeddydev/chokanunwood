import mongoose, { Schema, Document } from 'mongoose';

export interface IReceiptFormat extends Document {
  _id: string;
  name: string;
  config: IReceiptFormatConfig;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReceiptFormatConfig {
  totalAmountPattern: string;
  taxPattern: string;
  subtotalPattern: string;
  itemPattern: string;
  datePattern: string;
  receiptNumberPattern: string;
  currencySymbol: string;
  decimalSeparator: string;
  thousandSeparator: string;
}

const ReceiptFormatConfigSchema = new Schema<IReceiptFormatConfig>({
  totalAmountPattern: { type: String, required: true },
  taxPattern: { type: String, required: true },
  subtotalPattern: { type: String, required: true },
  itemPattern: { type: String, required: true },
  datePattern: { type: String, required: true },
  receiptNumberPattern: { type: String, required: true },
  currencySymbol: { type: String, default: '฿' },
  decimalSeparator: { type: String, default: '.' },
  thousandSeparator: { type: String, default: ',' }
});

const ReceiptFormatSchema = new Schema<IReceiptFormat>({
  name: { type: String, required: true },
  config: ReceiptFormatConfigSchema,
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

export const ReceiptFormat = mongoose.models.ReceiptFormat || mongoose.model<IReceiptFormat>('ReceiptFormat', ReceiptFormatSchema);
