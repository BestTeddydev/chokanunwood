'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Edit3,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';

interface ParsedWeightData {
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

interface OCRResult {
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

export default function ReceiptUploadPage() {
  const [step, setStep] = useState<'upload' | 'review' | 'save'>('upload');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [, setParsedData] = useState<ParsedWeightData | null>(null);
  const [editableData, setEditableData] = useState<ParsedWeightData | null>(null);
  const [showRawText, setShowRawText] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setError(null);

      // สร้าง preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processOCR = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const response = await fetch('/api/ocr/process', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      console.log('=================ocr process===================');
      console.log(data);
      console.log('====================================');
      if (data.success) {
        setOcrResult(data.data.ocrResult);
        setParsedData(data.data.parsedData);
        setEditableData(data.data.parsedData);
        setStep('review');
      } else {
        setError(data.error || 'เกิดข้อผิดพลาดในการประมวลผล OCR');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('เกิดข้อผิดพลาดในการประมวลผล OCR');
    } finally {
      setLoading(false);
    }
  };

  const saveReceipt = async () => {
    if (!editableData || !selectedFile) return;

    setSaving(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('parsedData', JSON.stringify(editableData));

      const response = await fetch('/api/receipts', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setStep('save');
      } else {
        setError(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSaving(false);
    }
  };

  const updateEditableData = (field: string, value: unknown) => {
    if (!editableData) return;

    setEditableData(prev => {
      if (!prev) return null;

      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...(prev[parent as keyof ParsedWeightData] as unknown as Record<string, unknown>),
            [child]: value
          }
        };
      }

      return {
        ...prev,
        [field]: value
      };
    });
  };

  const calculateTotalAmount = () => {
    if (!editableData) return;

    if (editableData.pricePerKg && editableData.netWeight) {
      const total = editableData.pricePerKg * editableData.netWeight;
      setEditableData(prev => {
        if (!prev) return null;
        return {
          ...prev,
          totalAmount: total
        };
      });
    }
  };


  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return <Badge variant="default" className="bg-green-500">สูง</Badge>;
    if (confidence >= 60) return <Badge variant="outline" className="border-yellow-500 text-yellow-600">ปานกลาง</Badge>;
    return <Badge variant="destructive">ต่ำ</Badge>;
  };

  const resetForm = () => {
    setStep('upload');
    setSelectedFile(null);
    setPreview(null);
    setOcrResult(null);
    setParsedData(null);
    setEditableData(null);
    setShowRawText(false);
    setError(null);
  };
  console.log('==============step======================');
  console.log(step, ocrResult, editableData);
  console.log('====================================');
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <FileText className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            อัปโหลดและตรวจสอบใบชั่งน้ำหนัก
          </h1>
          <p className="text-gray-600">
            อัปโหลดรูปภาพใบชั่งน้ำหนัก ตรวจสอบข้อมูลที่อ่านได้ และบันทึกลงฐานข้อมูล
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className={`flex items-center space-x-2 ${step === 'upload' ? 'text-blue-600' : step === 'review' || step === 'save' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'upload' ? 'bg-blue-600 text-white' : step === 'review' || step === 'save' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                1
              </div>
              <span className="font-medium">อัปโหลดรูปภาพ</span>
            </div>
            <div className={`w-16 h-1 ${step === 'review' || step === 'save' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center space-x-2 ${step === 'review' ? 'text-blue-600' : step === 'save' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'review' ? 'bg-blue-600 text-white' : step === 'save' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                2
              </div>
              <span className="font-medium">ตรวจสอบข้อมูล</span>
            </div>
            <div className={`w-16 h-1 ${step === 'save' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center space-x-2 ${step === 'save' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'save' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                3
              </div>
              <span className="font-medium">บันทึกข้อมูล</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Upload */}
        {step === 'upload' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                อัปโหลดรูปภาพใบชั่งน้ำหนัก
              </CardTitle>
              <CardDescription>
                เลือกรูปภาพใบชั่งน้ำหนักที่ต้องการประมวลผลด้วยระบบ OCR
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="receipt-image">รูปภาพใบชั่งน้ำหนัก</Label>
                  <Input
                    id="receipt-image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="mt-1"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    รองรับไฟล์รูปภาพ: JPG, PNG, GIF (ขนาดไม่เกิน 10MB)
                  </p>
                </div>

                {preview && (
                  <div>
                    <Label>ตัวอย่างรูปภาพ</Label>
                    <div className="mt-2 p-4 border rounded-lg bg-gray-50">
                      <img
                        src={preview}
                        alt="Preview"
                        className="max-w-full max-h-64 object-contain mx-auto"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    onClick={processOCR}
                    disabled={!selectedFile || loading}
                    className="flex-1"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        กำลังประมวลผล OCR...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        ประมวลผล OCR
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Review */}
        {step === 'review' && ocrResult && editableData && (
          <div className="space-y-6">
            {/* OCR Results Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  สรุปผลการประมวลผล OCR
                </CardTitle>
                <CardDescription>
                  ข้อมูลสถิติการอ่านข้อความจากรูปภาพ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {ocrResult.confidence.toFixed(1)}%
                    </div>
                    <p className="text-sm text-gray-600">ความเชื่อมั่น OCR</p>
                    <div className="mt-2">
                      {getConfidenceBadge(ocrResult.confidence)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {ocrResult.words.length}
                    </div>
                    <p className="text-sm text-gray-600">จำนวนคำที่อ่านได้</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {ocrResult.lines.length}
                    </div>
                    <p className="text-sm text-gray-600">จำนวนบรรทัด</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Editable Data Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit3 className="w-5 h-5" />
                  ตรวจสอบและแก้ไขข้อมูล
                </CardTitle>
                <CardDescription>
                  ตรวจสอบข้อมูลที่อ่านได้และแก้ไขหากจำเป็น
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">ข้อมูลพื้นฐาน</TabsTrigger>
                    <TabsTrigger value="items">รายการสินค้า</TabsTrigger>
                    <TabsTrigger value="raw">ข้อความดิบ</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="receiptNumber">เลขที่ใบชั่งน้ำหนัก</Label>
                        <Input
                          id="receiptNumber"
                          value={editableData.receiptNumber || ''}
                          onChange={(e) => updateEditableData('receiptNumber', e.target.value)}
                          placeholder="เลขที่ใบชั่งน้ำหนัก"
                        />
                      </div>
                      <div>
                        <Label htmlFor="date">วันที่</Label>
                        <Input
                          id="date"
                          type="date"
                          value={editableData.date || ''}
                          onChange={(e) => updateEditableData('date', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="time">เวลา</Label>
                        <Input
                          id="time"
                          type="time"
                          value={editableData.time || ''}
                          onChange={(e) => updateEditableData('time', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="companyName">ชื่อสถานีชั่ง/บริษัท</Label>
                        <Input
                          id="companyName"
                          value={editableData.companyName || ''}
                          onChange={(e) => updateEditableData('companyName', e.target.value)}
                          placeholder="ชื่อสถานีชั่ง/บริษัท"
                        />
                      </div>
                      <div>
                        <Label htmlFor="licensePlate">ทะเบียนรถ</Label>
                        <Input
                          id="licensePlate"
                          value={editableData.licensePlate || ''}
                          onChange={(e) => updateEditableData('licensePlate', e.target.value)}
                          placeholder="ทะเบียนรถ"
                        />
                      </div>
                      <div>
                        <Label htmlFor="vehicleType">ประเภทรถ</Label>
                        <Input
                          id="vehicleType"
                          value={editableData.vehicleType || ''}
                          onChange={(e) => updateEditableData('vehicleType', e.target.value)}
                          placeholder="ประเภทรถ"
                        />
                      </div>
                      <div>
                        <Label htmlFor="customerName">ชื่อลูกค้า</Label>
                        <Input
                          id="customerName"
                          value={editableData.customerName || ''}
                          onChange={(e) => updateEditableData('customerName', e.target.value)}
                          placeholder="ชื่อลูกค้า"
                        />
                      </div>
                      <div>
                        <Label htmlFor="driverName">ชื่อคนขับ</Label>
                        <Input
                          id="driverName"
                          value={editableData.driverName || ''}
                          onChange={(e) => updateEditableData('driverName', e.target.value)}
                          placeholder="ชื่อคนขับ"
                        />
                      </div>
                      <div>
                        <Label htmlFor="productName">ชื่อสินค้า</Label>
                        <Input
                          id="productName"
                          value={editableData.productName || ''}
                          onChange={(e) => updateEditableData('productName', e.target.value)}
                          placeholder="ชื่อสินค้า"
                        />
                      </div>
                      <div>
                        <Label htmlFor="location">สถานที่ชั่ง</Label>
                        <Input
                          id="location"
                          value={editableData.location || ''}
                          onChange={(e) => updateEditableData('location', e.target.value)}
                          placeholder="สถานที่ชั่ง"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="items" className="space-y-4">
                    <div className="space-y-4">
                      <h4 className="font-semibold">ข้อมูลน้ำหนักและการชำระเงิน</h4>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="grossWeight">น้ำหนักรวม (กก.)</Label>
                          <Input
                            id="grossWeight"
                            type="number"
                            step="0.01"
                            value={editableData.grossWeight || 0}
                            onChange={(e) => updateEditableData('grossWeight', parseFloat(e.target.value) || 0)}
                            placeholder="น้ำหนักรวม"
                          />
                        </div>
                        <div>
                          <Label htmlFor="tareWeight">น้ำหนักรถเปล่า (กก.)</Label>
                          <Input
                            id="tareWeight"
                            type="number"
                            step="0.01"
                            value={editableData.tareWeight || 0}
                            onChange={(e) => updateEditableData('tareWeight', parseFloat(e.target.value) || 0)}
                            placeholder="น้ำหนักรถเปล่า"
                          />
                        </div>
                        <div>
                          <Label htmlFor="netWeight">น้ำหนักสุทธิ (กก.)</Label>
                          <Input
                            id="netWeight"
                            type="number"
                            step="0.01"
                            value={editableData.netWeight || 0}
                            onChange={(e) => updateEditableData('netWeight', parseFloat(e.target.value) || 0)}
                            placeholder="น้ำหนักสุทธิ"
                          />
                        </div>
                        <div>
                          <Label htmlFor="deductWeight">หักน้ำหนัก (กก.)</Label>
                          <Input
                            id="deductWeight"
                            type="number"
                            step="0.01"
                            value={editableData.deductWeight || 0}
                            onChange={(e) => updateEditableData('deductWeight', parseFloat(e.target.value) || 0)}
                            placeholder="หักน้ำหนัก"
                          />
                        </div>
                        <div>
                          <Label htmlFor="remainingWeight">น้ำหนักคงเหลือ (กก.)</Label>
                          <Input
                            id="remainingWeight"
                            type="number"
                            step="0.01"
                            value={editableData.remainingWeight || 0}
                            onChange={(e) => updateEditableData('remainingWeight', parseFloat(e.target.value) || 0)}
                            placeholder="น้ำหนักคงเหลือ"
                          />
                        </div>
                        <div>
                          <Label htmlFor="pricePerKg">ราคาต่อกิโล (บาท)</Label>
                          <Input
                            id="pricePerKg"
                            type="number"
                            step="0.01"
                            value={editableData.pricePerKg || 0}
                            onChange={(e) => {
                              updateEditableData('pricePerKg', parseFloat(e.target.value) || 0);
                              calculateTotalAmount();
                            }}
                            placeholder="ราคาต่อกิโล"
                          />
                        </div>
                        <div>
                          <Label htmlFor="totalAmount">ยอดรวม (บาท)</Label>
                          <Input
                            id="totalAmount"
                            type="number"
                            step="0.01"
                            value={editableData.totalAmount || 0}
                            onChange={(e) => updateEditableData('totalAmount', parseFloat(e.target.value) || 0)}
                            placeholder="ยอดรวม"
                            className="font-bold text-lg"
                          />
                        </div>
                        <div>
                          <Label htmlFor="amount">เป็นเงิน (บาท)</Label>
                          <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            value={editableData.amount || 0}
                            onChange={(e) => updateEditableData('amount', parseFloat(e.target.value) || 0)}
                            placeholder="เป็นเงิน"
                          />
                        </div>
                        <div>
                          <Label htmlFor="remaining">คงเหลือ (บาท)</Label>
                          <Input
                            id="remaining"
                            type="number"
                            step="0.01"
                            value={editableData.remaining || 0}
                            onChange={(e) => updateEditableData('remaining', parseFloat(e.target.value) || 0)}
                            placeholder="คงเหลือ"
                          />
                        </div>
                        <div>
                          <Label htmlFor="paymentMethod">วิธีการชำระเงิน</Label>
                          <Input
                            id="paymentMethod"
                            value={editableData.paymentMethod || ''}
                            onChange={(e) => updateEditableData('paymentMethod', e.target.value)}
                            placeholder="วิธีการชำระเงิน"
                          />
                        </div>
                        <div>
                          <Label htmlFor="operator">ผู้ปฏิบัติงาน</Label>
                          <Input
                            id="operator"
                            value={editableData.operator || ''}
                            onChange={(e) => updateEditableData('operator', e.target.value)}
                            placeholder="ผู้ปฏิบัติงาน"
                          />
                        </div>
                        <div>
                          <Label htmlFor="notes">หมายเหตุ</Label>
                          <Input
                            id="notes"
                            value={editableData.notes || ''}
                            onChange={(e) => updateEditableData('notes', e.target.value)}
                            placeholder="หมายเหตุ"
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="raw" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold">ข้อความดิบจาก OCR</h4>
                      <Button
                        variant="outline"
                        onClick={() => setShowRawText(!showRawText)}
                      >
                        {showRawText ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                        {showRawText ? 'ซ่อนข้อความ' : 'แสดงข้อความ'}
                      </Button>
                    </div>
                    {showRawText && (
                      <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                        <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                          {ocrResult.text}
                        </pre>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={resetForm}
                className="flex-1"
              >
                เริ่มใหม่
              </Button>
              <Button
                onClick={saveReceipt}
                disabled={saving}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    กำลังบันทึก...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    บันทึกข้อมูล
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Save Success */}
        {step === 'save' && (
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                บันทึกข้อมูลสำเร็จ!
              </h2>
              <p className="text-gray-600 mb-6">
                ข้อมูลใบชั่งน้ำหนักได้ถูกบันทึกลงฐานข้อมูลเรียบร้อยแล้ว
              </p>
              <div className="flex gap-4 justify-center">
                <Button
                  variant="outline"
                  onClick={resetForm}
                >
                  อัปโหลดใบชั่งน้ำหนักใหม่
                </Button>
                <Button
                  onClick={() => window.location.href = '/dashboard'}
                >
                  กลับไปหน้า Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
