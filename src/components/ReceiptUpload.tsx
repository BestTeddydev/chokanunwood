'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload } from 'lucide-react';

interface ReceiptUploadProps {
  onUploadSuccess?: (receipt: {
    id: string;
    receiptNumber: string;
    totalAmount: number;
    status: string;
    extractedText: string;
    parsedData: any;
  }) => void;
}

export default function ReceiptUpload({ onUploadSuccess }: ReceiptUploadProps) {
  const [formData, setFormData] = useState({
    receiptNumber: '',
    date: new Date().toISOString().split('T')[0],
    receipt: null as File | null
  });

  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, receipt: file }));

      // สร้าง preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('auth-token');
      const formDataToSend = new FormData();

      if (formData.receipt) {
        formDataToSend.append('receipt', formData.receipt);
      }
      formDataToSend.append('receiptNumber', formData.receiptNumber);
      formDataToSend.append('date', formData.date);

      const response = await fetch('/api/receipts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok) {
        alert('อัพโหลดใบเสร็จสำเร็จ!');
        setFormData({
          receiptNumber: '',
          date: new Date().toISOString().split('T')[0],
          receipt: null
        });
        setPreview(null);
        onUploadSuccess?.(data.receipt);
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการอัพโหลด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          อัพโหลดใบเสร็จ
        </CardTitle>
        <CardDescription>
          อัพโหลดรูปภาพใบเสร็จเพื่อประมวลผลด้วยระบบ OCR
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="receiptNumber">หมายเลขใบเสร็จ</Label>
            <Input
              id="receiptNumber"
              value={formData.receiptNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, receiptNumber: e.target.value }))}
              required
              placeholder="หมายเลขใบเสร็จ"
            />
          </div>

          <div>
            <Label htmlFor="date">วันที่</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="receipt">รูปภาพใบเสร็จ</Label>
            <Input
              id="receipt"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
            />
            {preview && (
              <div className="mt-2">
                <img
                  src={preview}
                  alt="Preview"
                  className="max-w-xs max-h-48 object-contain border rounded"
                />
              </div>
            )}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'กำลังประมวลผล...' : 'อัพโหลดใบเสร็จ'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
