import mongoose, { Schema, Document } from 'mongoose';

export interface IOCRTemplateField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'datetime';
  region: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  preprocessing?: {
    removeSpecialChars?: boolean;
    toUpperCase?: boolean;
    toLowerCase?: boolean;
    trim?: boolean;
    regex?: string;
  };
  validation?: {
    required?: boolean;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
}

export interface IOCRTemplate extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  imageWidth: number;
  imageHeight: number;
  fields: IOCRTemplateField[];
  isActive: boolean;
  isDefault: boolean;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OCRTemplateFieldSchema = new Schema<IOCRTemplateField>({
  name: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ['text', 'number', 'date', 'datetime'], required: true },
  region: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  preprocessing: {
    removeSpecialChars: { type: Boolean },
    toUpperCase: { type: Boolean },
    toLowerCase: { type: Boolean },
    trim: { type: Boolean },
    regex: { type: String }
  },
  validation: {
    required: { type: Boolean },
    pattern: { type: String },
    minLength: { type: Number },
    maxLength: { type: Number }
  }
});

const OCRTemplateSchema = new Schema<IOCRTemplate>({
  name: { type: String, required: true },
  description: { type: String },
  imageWidth: { type: Number, required: true },
  imageHeight: { type: Number, required: true },
  fields: [OCRTemplateFieldSchema],
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  createdBy: { type: String }
}, {
  timestamps: true
});

// สร้าง index
OCRTemplateSchema.index({ name: 1 });
OCRTemplateSchema.index({ isActive: 1 });
OCRTemplateSchema.index({ isDefault: 1 });

export const OCRTemplate = mongoose.models.OCRTemplate || mongoose.model<IOCRTemplate>('OCRTemplate', OCRTemplateSchema);
