'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Edit, Save, Trash2, FileText } from 'lucide-react';

interface ParsedReceiptData {
  receiptNumber?: string;
  date?: string;
  licensePlate?: string;
  companyName?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  discount?: number;
  weightIn?: number;
  weightOut?: number;
  netWeight?: number;
  remainingWeight?: number;
  amount?: number;
  remaining?: number;
  paymentMethod?: string;
  customerInfo?: string;
  confidence: number;
}

export default function VerifyReceiptPage() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedReceiptData | null>(null);
  const [editingData, setEditingData] = useState<ParsedReceiptData | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ocrText, setOcrText] = useState<string>('');

  // อัพโหลดรูปภาพ
  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadedImage(file);

    // สร้าง preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // ประมวลผล OCR
  const handleProcessOCR = async () => {
    if (!uploadedImage) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('image', uploadedImage);

      const response = await fetch('/api/images', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.data) {
        setParsedData(result.data.parsedData);
        setEditingData(result.data.parsedData);
        setOcrText(result.data.ocrResult?.text || '');
      }
    } catch (error) {
      console.error('Error processing OCR:', error);
    } finally {
      setUploading(false);
    }
  };

  // บันทึกข้อมูลใบเสร็จ
  const handleSaveReceipt = async () => {
    if (!editingData) return;

    try {
      setLoading(true);
      const response = await fetch('/api/receipts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptNumber: editingData.receiptNumber,
          date: editingData.date,
          licensePlate: editingData.licensePlate,
          companyName: editingData.companyName,
          items: editingData.items,
          subtotal: editingData.subtotal,
          tax: editingData.tax,
          total: editingData.total,
          discount: editingData.discount,
          weightIn: editingData.weightIn,
          weightOut: editingData.weightOut,
          netWeight: editingData.netWeight,
          remainingWeight: editingData.remainingWeight,
          amount: editingData.amount,
          remaining: editingData.remaining,
          paymentMethod: editingData.paymentMethod,
          status: 'confirmed'
        }),
      });

      if (response.ok) {
        alert('บันทึกข้อมูลใบเสร็จสำเร็จ!');
        // รีเซ็ตข้อมูล
        setUploadedImage(null);
        setImagePreview(null);
        setParsedData(null);
        setEditingData(null);
        setOcrText('');
      } else {
        const error = await response.json();
        alert(error.error || 'เกิดข้อผิดพลาดในการบันทึก');
      }
    } catch (error) {
      console.error('Error saving receipt:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setLoading(false);
    }
  };

  // แก้ไขข้อมูล
  const handleEdit = (field: string, value: any) => {
    if (!editingData) return;

    setEditingData({
      ...editingData,
      [field]: value,
    });
  };

  // แก้ไขรายการสินค้า
  const handleEditItem = (index: number, field: string, value: any) => {
    if (!editingData) return;

    const newItems = [...editingData.items];
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    };

    setEditingData({
      ...editingData,
      items: newItems,
    });
  };

  // เพิ่มรายการสินค้า
  const handleAddItem = () => {
    if (!editingData) return;

    setEditingData({
      ...editingData,
      items: [
        ...editingData.items,
        { name: '', quantity: 1, price: 0, total: 0 }
      ],
    });
  };

  // ลบรายการสินค้า
  const handleRemoveItem = (index: number) => {
    if (!editingData) return;

    const newItems = editingData.items.filter((_, i) => i !== index);
    setEditingData({
      ...editingData,
      items: newItems,
    });
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">บันทึกข้อมูลใบเสร็จ</h1>
        <p className="text-gray-600">แนบรูปภาพใบเสร็จ ประมวลผลข้อความ และบันทึกข้อมูล</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ส่วนอัพโหลดและแสดงรูปภาพ */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                อัพโหลดรูปภาพใบเสร็จ
              </CardTitle>
              <CardDescription>
                เลือกรูปภาพใบเสร็จเพื่อประมวลผลข้อความ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="w-full p-2 border rounded-md"
              />

              {imagePreview && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium mb-2">ตัวอย่างรูปภาพ:</h3>
                  <img
                    src={imagePreview}
                    alt="Receipt preview"
                    className="w-full max-h-64 object-contain border rounded-md"
                  />
                </div>
              )}

              {uploadedImage && !parsedData && (
                <Button
                  onClick={handleProcessOCR}
                  disabled={uploading}
                  className="w-full"
                >
                  {uploading ? 'กำลังประมวลผล...' : 'ประมวลผลข้อความ'}
                </Button>
              )}
            </CardContent>
          </Card>

          {ocrText && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  ข้อความที่อ่านได้
                </CardTitle>
                <CardDescription>
                  ข้อความที่ OCR ประมวลผลได้จากรูปภาพ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 p-4 rounded-md max-h-64 overflow-y-auto">
                  <pre className="text-sm whitespace-pre-wrap">{ocrText}</pre>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ส่วนแสดงและแก้ไขข้อมูล */}
        <div>
          {editingData ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit className="h-5 w-5" />
                  ตรวจสอบและแก้ไขข้อมูล
                </CardTitle>
                <CardDescription>
                  ตรวจสอบข้อมูลที่ประมวลผลได้และแก้ไขหากจำเป็น
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">ข้อมูลพื้นฐาน</TabsTrigger>
                    <TabsTrigger value="items">รายการสินค้า</TabsTrigger>
                    <TabsTrigger value="summary">สรุป</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">เลขที่ใบเสร็จ</label>
                        <input
                          type="text"
                          value={editingData.receiptNumber || ''}
                          onChange={(e) => handleEdit('receiptNumber', e.target.value)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">วันที่</label>
                        <input
                          type="text"
                          value={editingData.date || ''}
                          onChange={(e) => handleEdit('date', e.target.value)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">ทะเบียนรถ</label>
                        <input
                          type="text"
                          value={editingData.licensePlate || ''}
                          onChange={(e) => handleEdit('licensePlate', e.target.value)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">ชื่อบริษัท</label>
                        <input
                          type="text"
                          value={editingData.companyName || ''}
                          onChange={(e) => handleEdit('companyName', e.target.value)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="items" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">รายการสินค้า</h3>
                      <Button onClick={handleAddItem} size="sm">
                        เพิ่มรายการ
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {editingData.items.map((item, index) => (
                        <div key={index} className="p-3 border rounded-md">
                          <div className="grid grid-cols-4 gap-2">
                            <input
                              type="text"
                              placeholder="ชื่อสินค้า"
                              value={item.name}
                              onChange={(e) => handleEditItem(index, 'name', e.target.value)}
                              className="p-2 border rounded-md"
                            />
                            <input
                              type="number"
                              placeholder="จำนวน"
                              value={item.quantity}
                              onChange={(e) => handleEditItem(index, 'quantity', parseInt(e.target.value) || 0)}
                              className="p-2 border rounded-md"
                            />
                            <input
                              type="number"
                              placeholder="ราคา"
                              value={item.price}
                              onChange={(e) => handleEditItem(index, 'price', parseFloat(e.target.value) || 0)}
                              className="p-2 border rounded-md"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                placeholder="รวม"
                                value={item.total}
                                onChange={(e) => handleEditItem(index, 'total', parseFloat(e.target.value) || 0)}
                                className="p-2 border rounded-md"
                              />
                              <Button
                                onClick={() => handleRemoveItem(index)}
                                size="sm"
                                variant="destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="summary" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">ยอดรวมก่อนภาษี</label>
                        <input
                          type="number"
                          value={editingData.subtotal}
                          onChange={(e) => handleEdit('subtotal', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">ภาษี</label>
                        <input
                          type="number"
                          value={editingData.tax}
                          onChange={(e) => handleEdit('tax', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">ยอดรวม</label>
                        <input
                          type="number"
                          value={editingData.total}
                          onChange={(e) => handleEdit('total', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">หักเงิน</label>
                        <input
                          type="number"
                          value={editingData.discount || 0}
                          onChange={(e) => handleEdit('discount', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">น้ำหนักเข้า</label>
                        <input
                          type="number"
                          value={editingData.weightIn || 0}
                          onChange={(e) => handleEdit('weightIn', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">น้ำหนักออก</label>
                        <input
                          type="number"
                          value={editingData.weightOut || 0}
                          onChange={(e) => handleEdit('weightOut', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">น้ำหนักสุทธิ</label>
                        <input
                          type="number"
                          value={editingData.netWeight || 0}
                          onChange={(e) => handleEdit('netWeight', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">น้ำหนักคงเหลือ</label>
                        <input
                          type="number"
                          value={editingData.remainingWeight || 0}
                          onChange={(e) => handleEdit('remainingWeight', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">เป็นเงิน</label>
                        <input
                          type="number"
                          value={editingData.amount || 0}
                          onChange={(e) => handleEdit('amount', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">คงเหลือ</label>
                        <input
                          type="number"
                          value={editingData.remaining || 0}
                          onChange={(e) => handleEdit('remaining', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 mt-6">
                  <Button
                    onClick={handleSaveReceipt}
                    disabled={loading}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    บันทึกข้อมูลใบเสร็จ
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-gray-500">อัพโหลดรูปภาพและประมวลผลข้อความเพื่อเริ่มต้น</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

