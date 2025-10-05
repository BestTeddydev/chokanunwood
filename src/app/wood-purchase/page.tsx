'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { withPageAuth } from '@/lib/auth-hooks';

interface WoodSeller {
  _id: string;
  name: string;
  idCard: string;
  licensePlate: string;
  phone?: string;
  address?: string;
}

interface DocumentAIData {
  receiptNumber?: string;
  dateTimeIn?: string;
  dateTimeOut?: string;
  weightIn?: number;
  weightOut?: number;
  netWeight?: number;
  tareWeight?: number;
  price?: number;
  pen?: number;
  hak?: number;
  balance?: number;
}

function WoodPurchasePage() {
  const [licensePlate, setLicensePlate] = useState('');
  const [seller, setSeller] = useState<WoodSeller | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // ฟอร์มข้อมูลการซื้อไม้
  const [purchaseData, setPurchaseData] = useState({
    timeIn: '',
    timeOut: '',
    receiptNumber: '',
    weightIn: '',
    weightOut: '',
    netWeight: '',
    deductWeight: '',
    price: '',
    deductMoney: '',
    balance: '',
    productType: '',
    notes: ''
  });

  // ฟอร์มข้อมูลคนขายไม้ใหม่
  const [newSellerData, setNewSellerData] = useState({
    name: '',
    idCard: '',
    licensePlate: '',
    phone: '',
    address: ''
  });

  const [isCreatingSeller, setIsCreatingSeller] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [documentAIResult, setDocumentAIResult] = useState<any>(null);
  const [isProcessingDocumentAI, setIsProcessingDocumentAI] = useState(false);

  // ค้นหาคนขายไม้ด้วยทะเบียนรถ
  const searchSeller = async () => {
    if (!licensePlate.trim()) {
      setSearchError('กรุณาระบุทะเบียนรถ');
      return;
    }

    setIsSearching(true);
    setSearchError('');

    try {
      const response = await fetch(`/api/wood-sellers?licensePlate=${encodeURIComponent(licensePlate)}`);
      const data = await response.json();

      if (response.ok) {
        setSeller(data.seller);
        setNewSellerData(prev => ({ ...prev, licensePlate: licensePlate.toUpperCase() }));
      } else {
        setSeller(null);
        setSearchError(data.error);
      }
    } catch (error) {
      console.error('Error searching seller:', error);
      setSearchError('เกิดข้อผิดพลาดในการค้นหา');
    } finally {
      setIsSearching(false);
    }
  };

  // สร้างคนขายไม้ใหม่
  const createNewSeller = async () => {
    if (!newSellerData.name || !newSellerData.idCard || !newSellerData.licensePlate) {
      alert('กรุณากรอกข้อมูลที่จำเป็น (ชื่อ, รหัสบัตรประชาชน, ทะเบียนรถ)');
      return;
    }

    setIsCreatingSeller(true);

    try {
      const response = await fetch('/api/wood-sellers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSellerData),
      });

      const data = await response.json();

      if (response.ok) {
        setSeller(data.seller);
        alert('สร้างข้อมูลคนขายไม้สำเร็จ');
        // รีเซ็ตฟอร์ม
        setNewSellerData({
          name: '',
          idCard: '',
          licensePlate: '',
          phone: '',
          address: ''
        });
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error creating seller:', error);
      alert('เกิดข้อผิดพลาดในการสร้างข้อมูล');
    } finally {
      setIsCreatingSeller(false);
    }
  };

  // ประมวลผล Document AI
  const processDocumentAI = async () => {
    if (!selectedImage) {
      alert('กรุณาเลือกรูปภาพ');
      return;
    }

    setIsProcessingDocumentAI(true);

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);

      const response = await fetch('/api/wood-purchases/ocr', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setDocumentAIResult(data);
        // เติมข้อมูลจาก Document AI
        if (data.parsedData) {
          const documentAIData = data.parsedData;
          setPurchaseData(prev => ({
            ...prev,
            receiptNumber: documentAIData.receiptNumber || '',
            timeIn: documentAIData.dateTimeIn || '',
            timeOut: documentAIData.dateTimeOut || '',
            weightIn: documentAIData.weightIn?.toString() || '',
            weightOut: documentAIData.weightOut?.toString() || '',
            netWeight: documentAIData.netWeight?.toString() || '',
            price: documentAIData.price?.toString() || '',
            balance: documentAIData.balance?.toString() || '',
            deductMoney: documentAIData.deductMoney?.toString() || '',
            productType: documentAIData.productType || ''
          }));
        }
        alert('ประมวลผล Document AI สำเร็จ');
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error processing Document AI:', error);
      alert('เกิดข้อผิดพลาดในการประมวลผล Document AI');
    } finally {
      setIsProcessingDocumentAI(false);
    }
  };

  // บันทึกข้อมูลการซื้อไม้
  const submitPurchase = async () => {
    if (!seller) {
      alert('กรุณาค้นหาหรือสร้างข้อมูลคนขายไม้ก่อน');
      return;
    }

    // ตรวจสอบข้อมูลที่จำเป็น
    const requiredFields = ['timeIn', 'timeOut', 'receiptNumber', 'weightIn', 'weightOut', 'netWeight', 'price', 'balance', 'productType'];
    const missingFields = requiredFields.filter(field => !purchaseData[field as keyof typeof purchaseData]);

    if (missingFields.length > 0) {
      alert(`กรุณากรอกข้อมูลที่จำเป็น: ${missingFields.join(', ')}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/wood-purchases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sellerId: seller._id,
          ...purchaseData
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('บันทึกข้อมูลการซื้อไม้สำเร็จ');
        // รีเซ็ตฟอร์ม
        setPurchaseData({
          timeIn: '',
          timeOut: '',
          receiptNumber: '',
          weightIn: '',
          weightOut: '',
          netWeight: '',
          deductWeight: '',
          price: '',
          deductMoney: '',
          balance: '',
          productType: '',
          notes: ''
        });
        setSelectedImage(null);
        setDocumentAIResult(null);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error submitting purchase:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">ระบบซื้อไม้</h1>
                <p className="text-sm text-gray-600">บันทึกการซื้อไม้ใหม่</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link href="/admin">
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span>กลับ</span>
                </Button>
              </Link>
              <Link href="/purchase-dashboard">
                <Button variant="outline" size="sm">
                  ดูสถิติ
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <Tabs defaultValue="search" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur-sm shadow-sm">
            <TabsTrigger value="search" className="flex items-center space-x-2">
              <Package className="w-4 h-4" />
              <span>ค้นหาคนขายไม้</span>
            </TabsTrigger>
            <TabsTrigger value="purchase" disabled={!seller} className="flex items-center space-x-2">
              <Save className="w-4 h-4" />
              <span>บันทึกการซื้อไม้</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  <span>ค้นหาคนขายไม้</span>
                </h2>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="licensePlate">ทะเบียนรถ</Label>
                    <div className="flex gap-2">
                      <Input
                        id="licensePlate"
                        value={licensePlate}
                        onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                        placeholder="เช่น กข-1234"
                        className="flex-1"
                      />
                      <Button
                        onClick={searchSeller}
                        disabled={isSearching}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        {isSearching ? 'กำลังค้นหา...' : 'ค้นหา'}
                      </Button>
                    </div>
                    {searchError && (
                      <p className="text-red-500 text-sm mt-1">{searchError}</p>
                    )}
                  </div>

                  {seller && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200 shadow-sm">
                      <h3 className="font-semibold text-green-800 mb-3 flex items-center space-x-2">
                        <Package className="w-5 h-5" />
                        <span>พบข้อมูลคนขายไม้</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <p><strong className="text-green-700">ชื่อ:</strong> <span className="text-gray-700">{seller.name}</span></p>
                          <p><strong className="text-green-700">รหัสบัตรประชาชน:</strong> <span className="text-gray-700">{seller.idCard}</span></p>
                          <p><strong className="text-green-700">ทะเบียนรถ:</strong> <span className="text-gray-700">{seller.licensePlate}</span></p>
                        </div>
                        <div className="space-y-2">
                          {seller.phone && <p><strong className="text-green-700">เบอร์โทร:</strong> <span className="text-gray-700">{seller.phone}</span></p>}
                          {seller.address && <p><strong className="text-green-700">ที่อยู่:</strong> <span className="text-gray-700">{seller.address}</span></p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {!seller && searchError && (
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-yellow-800">ไม่พบข้อมูลคนขายไม้</h3>
                      <p className="text-sm text-yellow-700 mt-1">
                        กรุณาสร้างข้อมูลคนขายไม้ใหม่
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* ฟอร์มสร้างคนขายไม้ใหม่ */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
                  <Package className="w-5 h-5 text-purple-600" />
                  <span>สร้างข้อมูลคนขายไม้ใหม่</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">ชื่อ *</Label>
                    <Input
                      id="name"
                      value={newSellerData.name}
                      onChange={(e) => setNewSellerData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="ชื่อ-นามสกุล"
                    />
                  </div>

                  <div>
                    <Label htmlFor="idCard">รหัสบัตรประชาชน *</Label>
                    <Input
                      id="idCard"
                      value={newSellerData.idCard}
                      onChange={(e) => setNewSellerData(prev => ({ ...prev, idCard: e.target.value }))}
                      placeholder="13 หลัก"
                    />
                  </div>

                  <div>
                    <Label htmlFor="newLicensePlate">ทะเบียนรถ *</Label>
                    <Input
                      id="newLicensePlate"
                      value={newSellerData.licensePlate}
                      onChange={(e) => setNewSellerData(prev => ({ ...prev, licensePlate: e.target.value.toUpperCase() }))}
                      placeholder="เช่น กข-1234"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">เบอร์โทร</Label>
                    <Input
                      id="phone"
                      value={newSellerData.phone}
                      onChange={(e) => setNewSellerData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="08x-xxx-xxxx"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="address">ที่อยู่</Label>
                    <Input
                      id="address"
                      value={newSellerData.address}
                      onChange={(e) => setNewSellerData(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="ที่อยู่"
                    />
                  </div>
                </div>

                <Button
                  onClick={createNewSeller}
                  disabled={isCreatingSeller}
                  className="mt-4"
                >
                  {isCreatingSeller ? 'กำลังสร้าง...' : 'สร้างข้อมูลคนขายไม้'}
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="purchase" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
                  <Save className="w-5 h-5 text-green-600" />
                  <span>บันทึกการซื้อไม้</span>
                </h2>

                {seller && (
                  <div className="bg-blue-50 p-4 rounded-lg mb-6">
                    <h3 className="font-semibold text-blue-800">ข้อมูลคนขายไม้</h3>
                    <div className="mt-2 space-y-1 text-sm">
                      <p><strong>ชื่อ:</strong> {seller.name}</p>
                      <p><strong>ทะเบียนรถ:</strong> {seller.licensePlate}</p>
                    </div>
                  </div>
                )}

                {/* อัปโหลดรูปภาพและ Document AI */}
                <div className="mb-6">
                  <Label htmlFor="receiptImage">แนบรูปภาพใบเสร็จ</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="receiptImage"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
                      className="flex-1"
                    />
                    <Button
                      onClick={processDocumentAI}
                      disabled={!selectedImage || isProcessingDocumentAI}
                      variant="outline"
                    >
                      {isProcessingDocumentAI ? 'กำลังประมวลผล...' : 'ประมวลผล Document AI'}
                    </Button>
                  </div>
                  {documentAIResult && (
                    <div className="mt-2 p-3 bg-gray-50 rounded text-sm">
                      <p className="font-semibold">ผลการประมวลผล AI:</p>
                      <p>ความเชื่อมั่น: {documentAIResult.ocrResult?.confidence}%</p>
                    </div>
                  )}
                </div>

                {/* ฟอร์มข้อมูลการซื้อไม้ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="timeIn">เวลารถเข้า *</Label>
                    <Input
                      id="timeIn"
                      type="datetime-local"
                      value={purchaseData.timeIn}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, timeIn: e.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="timeOut">เวลารถออก *</Label>
                    <Input
                      id="timeOut"
                      type="datetime-local"
                      value={purchaseData.timeOut}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, timeOut: e.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="receiptNumber">เลขที่ชั่งน้ำหนัก *</Label>
                    <Input
                      id="receiptNumber"
                      value={purchaseData.receiptNumber}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, receiptNumber: e.target.value }))}
                      placeholder="เลขที่ใบเสร็จ"
                    />
                  </div>

                  <div>
                    <Label htmlFor="weightIn">น้ำหนักเข้า (กก.) *</Label>
                    <Input
                      id="weightIn"
                      type="number"
                      step="0.01"
                      value={purchaseData.weightIn}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, weightIn: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="weightOut">น้ำหนักออก (กก.) *</Label>
                    <Input
                      id="weightOut"
                      type="number"
                      step="0.01"
                      value={purchaseData.weightOut}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, weightOut: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="netWeight">น้ำหนักสุทธิ (กก.) *</Label>
                    <Input
                      id="netWeight"
                      type="number"
                      step="0.01"
                      value={purchaseData.netWeight}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, netWeight: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="deductWeight">หักน้ำหนัก (กก.)</Label>
                    <Input
                      id="deductWeight"
                      type="number"
                      step="0.01"
                      value={purchaseData.deductWeight}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, deductWeight: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="productType">ประเภทสินค้า *</Label>
                    <select
                      id="productType"
                      value={purchaseData.productType}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, productType: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">เลือกประเภทสินค้า</option>
                      <option value="ไม้ฟืนเบญ">ไม้ฟืนเบญ</option>
                      <option value="ไม้เมตรเบญ">ไม้เมตรเบญ</option>
                      <option value="ไม้ฟืนยูคา">ไม้ฟืนยูคา</option>
                      <option value="ไม้เมตรยูตา">ไม้เมตรยูตา</option>
                      <option value="ไม้เข็ม">ไม้เข็ม</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="price">ราคา (บาท/กก.) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={purchaseData.price}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="deductMoney">หักเงิน (บาท)</Label>
                    <Input
                      id="deductMoney"
                      type="number"
                      step="0.01"
                      value={purchaseData.deductMoney}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, deductMoney: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="balance">คงเหลือ (บาท) *</Label>
                    <Input
                      id="balance"
                      type="number"
                      step="0.01"
                      value={purchaseData.balance}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, balance: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="notes">หมายเหตุ</Label>
                    <Input
                      id="notes"
                      value={purchaseData.notes}
                      onChange={(e) => setPurchaseData(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="หมายเหตุเพิ่มเติม"
                    />
                  </div>
                </div>

                <Button
                  onClick={submitPurchase}
                  disabled={isSubmitting}
                  className="mt-6 w-full h-12 text-base font-medium bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      กำลังบันทึก...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <Save className="w-5 h-5 mr-2" />
                      บันทึกข้อมูลการซื้อไม้
                    </div>
                  )}
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default withPageAuth(WoodPurchasePage, 'admin');
