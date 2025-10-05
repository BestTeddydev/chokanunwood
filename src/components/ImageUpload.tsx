'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  Image as ImageIcon,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Eye,
  Trash2,
  Download
} from 'lucide-react';

interface ImageUploadProps {
  onUploadSuccess?: (data: any) => void;
}

interface ImageData {
  id: string;
  imagePath: string;
  thumbnailPath: string;
  originalFileName: string;
  fileSize: number;
  parsedData: {
    receiptNumber?: string;
    date?: string;
    total: number;
    tax: number;
    subtotal: number;
    items: Array<{
      name: string;
      quantity: number;
      price: number;
      total: number;
    }>;
    confidence: number;
  };
  validationResult: {
    isValid: boolean;
    score: number;
    issues: string[];
  };
  status: 'processing' | 'completed' | 'failed' | 'manual_review';
  processingTime: number;
  createdAt: string;
}

export default function ImageUpload({ onUploadSuccess }: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // ตรวจสอบประเภทไฟล์
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('กรุณาอัพโหลดไฟล์รูปภาพเท่านั้น (JPEG, PNG, GIF, WebP)');
      return;
    }

    // ตรวจสอบขนาดไฟล์ (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('ขนาดไฟล์ต้องไม่เกิน 10MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const token = localStorage.getItem('auth-token');
      const formData = new FormData();
      formData.append('image', file);

      // จำลอง progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch('/api/images', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const data = await response.json();

      if (response.ok) {
        alert('อัพโหลดและประมวลผลสำเร็จ!');
        onUploadSuccess?.(data.data);
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการอัพโหลด');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const getStatusBadge = (status: string, score?: number) => {
    switch (status) {
      case 'processing':
        return <Badge variant="secondary">กำลังประมวลผล</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-500">สำเร็จ</Badge>;
      case 'failed':
        return <Badge variant="destructive">ล้มเหลว</Badge>;
      case 'manual_review':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-600">ต้องตรวจสอบ</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            อัพโหลดรูปภาพใบเสร็จ
          </CardTitle>
          <CardDescription>
            ลากและวางไฟล์รูปภาพหรือคลิกเพื่อเลือกไฟล์
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
              } ${uploading ? 'pointer-events-none opacity-50' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploading}
            />

            {uploading ? (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                <div>
                  <p className="text-lg font-medium">กำลังประมวลผล...</p>
                  <p className="text-sm text-gray-600">กรุณารอสักครู่</p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">{uploadProgress}%</p>
              </div>
            ) : (
              <div className="space-y-4">
                <ImageIcon className="w-12 h-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    ลากและวางรูปภาพที่นี่
                  </p>
                  <p className="text-sm text-gray-600">
                    หรือคลิกเพื่อเลือกไฟล์
                  </p>
                </div>
                <div className="text-xs text-gray-500">
                  <p>รองรับไฟล์: JPEG, PNG, GIF, WebP</p>
                  <p>ขนาดสูงสุด: 10MB</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            คำแนะนำการใช้งาน
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2 text-green-600">✅ ควรทำ</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• ถ่ายรูปในแสงสว่างเพียงพอ</li>
                <li>• ให้รูปภาพชัดเจนและไม่เบลอ</li>
                <li>• จัดวางใบเสร็จให้อยู่ในกรอบภาพ</li>
                <li>• หลีกเลี่ยงเงาและแสงสะท้อน</li>
                <li>• ใช้ไฟล์คุณภาพสูง</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-red-600">❌ ไม่ควรทำ</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• ถ่ายรูปในที่มืดหรือแสงน้อย</li>
                <li>• ถ่ายรูปที่เบลอหรือไม่ชัด</li>
                <li>• ใบเสร็จขาดหรือไม่ครบ</li>
                <li>• มีเงาหรือแสงสะท้อนมาก</li>
                <li>• ใช้ไฟล์คุณภาพต่ำ</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
