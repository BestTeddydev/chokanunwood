import mongoose, { Schema, Document } from 'mongoose';

export interface IImageAnalysis extends Document {
  _id: string;
  sellerId: mongoose.Types.ObjectId;
  imagePath: string;
  thumbnailPath: string;
  originalFileName: string;
  fileSize: number;
  mimeType: string;
  ocrResult: IOCRResult;
  parsedData: IParsedReceiptData;
  validationResult: IValidationResult;
  status: 'processing' | 'completed' | 'failed' | 'manual_review';
  processingTime: number; // milliseconds
  createdAt: Date;
  updatedAt: Date;
}

export interface IOCRResult {
  text: string;
  confidence: number;
  words: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
  lines: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
}

export interface IParsedReceiptData {
  receiptNumber?: string;
  date?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod?: string;
  customerInfo?: string;
  confidence: number;
}

export interface IValidationResult {
  isValid: boolean;
  score: number;
  issues: string[];
}

const OCRWordSchema = new Schema({
  text: { type: String, required: true },
  confidence: { type: Number, required: true },
  bbox: {
    x0: { type: Number, required: true },
    y0: { type: Number, required: true },
    x1: { type: Number, required: true },
    y1: { type: Number, required: true }
  }
});

const OCRLineSchema = new Schema({
  text: { type: String, required: true },
  confidence: { type: Number, required: true },
  bbox: {
    x0: { type: Number, required: true },
    y0: { type: Number, required: true },
    x1: { type: Number, required: true },
    y1: { type: Number, required: true }
  }
});

const OCRResultSchema = new Schema<IOCRResult>({
  text: { type: String, required: true },
  confidence: { type: Number, required: true },
  words: [OCRWordSchema],
  lines: [OCRLineSchema]
});

const ReceiptItemSchema = new Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  total: { type: Number, required: true }
});

const ParsedReceiptDataSchema = new Schema<IParsedReceiptData>({
  receiptNumber: { type: String },
  date: { type: String },
  items: [ReceiptItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String },
  customerInfo: { type: String },
  confidence: { type: Number, required: true }
});

const ValidationResultSchema = new Schema<IValidationResult>({
  isValid: { type: Boolean, required: true },
  score: { type: Number, required: true },
  issues: [{ type: String }]
});

const ImageAnalysisSchema = new Schema<IImageAnalysis>({
  sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true },
  imagePath: { type: String, required: true },
  thumbnailPath: { type: String, required: true },
  originalFileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  mimeType: { type: String, required: true },
  ocrResult: OCRResultSchema,
  parsedData: ParsedReceiptDataSchema,
  validationResult: ValidationResultSchema,
  status: { 
    type: String, 
    enum: ['processing', 'completed', 'failed', 'manual_review'], 
    default: 'processing' 
  },
  processingTime: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Indexes for better performance
ImageAnalysisSchema.index({ sellerId: 1, createdAt: -1 });
ImageAnalysisSchema.index({ status: 1 });
ImageAnalysisSchema.index({ 'parsedData.date': 1 });

export const ImageAnalysis = mongoose.models.ImageAnalysis || mongoose.model<IImageAnalysis>('ImageAnalysis', ImageAnalysisSchema);
