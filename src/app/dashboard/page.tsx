'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Receipt,
  BarChart3,
  User,
  Truck,
  Plus,
  Image as ImageIcon
} from 'lucide-react';
import ReceiptUpload from '@/components/ReceiptUpload';
import ReceiptList from '@/components/ReceiptList';
import SummaryReport from '@/components/SummaryReport';

interface SellerDashboardProps {
  // Add props here if needed
}

export default function SellerDashboard({ }: SellerDashboardProps) {
  const [activeTab, setActiveTab] = useState('upload');
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [sellerData, setSellerData] = useState<{
    businessName: string;
    businessLicense?: string;
    taxId?: string;
    vehicles: Array<{
      licensePlate: string;
      vehicleType: string;
      brand?: string;
      model?: string;
      year?: number;
      capacity?: string;
    }>;
    isActive: boolean;
  } | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchSellerData();
  }, []);

  const fetchSellerData = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch('/api/sellers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setSellerData(data.seller);
      } else {
        console.error('Error fetching seller data:', data.error);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleUploadSuccess = () => {
    // Refresh receipt list
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">แดชบอร์ดผู้ขาย</h1>
              <p className="text-sm text-gray-600">
                {sellerData?.businessName || 'กำลังโหลดข้อมูล...'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-600">ผู้ขาย</p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.removeItem('auth-token');
                  localStorage.removeItem('user');
                  window.location.href = '/auth';
                }}
              >
                ออกจากระบบ
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">ใบชั่งน้ำหนักทั้งหมด</p>
                  <p className="text-2xl font-bold">24</p>
                </div>
                <Receipt className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">รอตรวจสอบ</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
                <Badge variant="secondary">รอตรวจสอบ</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">ยอดขายรวม</p>
                  <p className="text-2xl font-bold">฿125,000</p>
                </div>
                <BarChart3 className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">รถทั้งหมด</p>
                  <p className="text-2xl font-bold">{sellerData?.vehicles?.length || 0}</p>
                </div>
                <Truck className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="upload">อัพโหลดใบชั่งน้ำหนัก</TabsTrigger>
            <TabsTrigger value="receipts">รายการใบชั่งน้ำหนัก</TabsTrigger>
            <TabsTrigger value="images">จัดการรูปภาพ</TabsTrigger>
            <TabsTrigger value="reports">รายงานสรุป</TabsTrigger>
            <TabsTrigger value="profile">ข้อมูลส่วนตัว</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-6">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">อัปโหลดใบชั่งน้ำหนัก</h2>
                <p className="text-gray-600 mb-6">
                  เลือกวิธีการอัปโหลดใบชั่งน้ำหนักที่ต้องการ
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => window.location.href = '/receipt-upload'}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-blue-500" />
                      อัปโหลดและตรวจสอบใบชั่งน้ำหนัก
                    </CardTitle>
                    <CardDescription>
                      อัปโหลดรูปภาพใบชั่งน้ำหนัก ตรวจสอบข้อมูลที่อ่านได้ และบันทึกลงฐานข้อมูล
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>• ตรวจสอบข้อมูลก่อนบันทึก</p>
                      <p>• แก้ไขข้อมูลได้</p>
                      <p>• ระบบ OCR อัตโนมัติ</p>
                      <p>• รองรับข้อมูลน้ำหนักและราคา</p>
                    </div>
                    <Button className="w-full mt-4">
                      เริ่มอัปโหลด
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-green-500" />
                      อัปโหลดแบบเดิม
                    </CardTitle>
                    <CardDescription>
                      อัปโหลดใบเสร็จแบบเดิม (บันทึกทันที)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>• บันทึกข้อมูลทันที</p>
                      <p>• ใช้สำหรับกรณีเร่งด่วน</p>
                      <p>• ตรวจสอบภายหลัง</p>
                    </div>
                    <div className="mt-4">
                      <ReceiptUpload onUploadSuccess={handleUploadSuccess} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="receipts" className="mt-6">
            <ReceiptList isAdmin={false} />
          </TabsContent>

          <TabsContent value="images" className="mt-6">
            <div className="space-y-6">
              <div className="text-center">
                <ImageIcon className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold mb-2">จัดการรูปภาพและสถิติ</h2>
                <p className="text-gray-600 mb-6">
                  อัพโหลดรูปภาพใบเสร็จและดูสถิติการประมวลผล OCR
                </p>
                <Button onClick={() => window.location.href = '/images'}>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  ไปยังหน้าจัดการรูปภาพ
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="mt-6">
            <SummaryReport isAdmin={false} />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    ข้อมูลธุรกิจ
                  </CardTitle>
                  <CardDescription>
                    ข้อมูลธุรกิจและข้อมูลส่วนตัว
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sellerData ? (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">ชื่อธุรกิจ</label>
                        <p className="text-lg font-semibold">{sellerData.businessName}</p>
                      </div>

                      {sellerData.businessLicense && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">เลขทะเบียนพาณิชย์</label>
                          <p className="text-lg">{sellerData.businessLicense}</p>
                        </div>
                      )}

                      {sellerData.taxId && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">เลขประจำตัวผู้เสียภาษี</label>
                          <p className="text-lg">{sellerData.taxId}</p>
                        </div>
                      )}

                      <div>
                        <label className="text-sm font-medium text-gray-600">สถานะ</label>
                        <Badge variant={sellerData.isActive ? 'default' : 'secondary'}>
                          {sellerData.isActive ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    ข้อมูลรถ
                  </CardTitle>
                  <CardDescription>
                    รายการรถที่ลงทะเบียนไว้
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {sellerData?.vehicles && sellerData.vehicles.length > 0 ? (
                    <div className="space-y-3">
                      {sellerData.vehicles.map((vehicle: {
                        licensePlate: string;
                        vehicleType: string;
                        brand?: string;
                        model?: string;
                        year?: number;
                        capacity?: string;
                      }, index: number) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold">{vehicle.licensePlate}</h3>
                              <p className="text-sm text-gray-600">{vehicle.vehicleType}</p>
                            </div>
                            <div className="text-right text-sm text-gray-600">
                              {vehicle.brand && vehicle.model && (
                                <p>{vehicle.brand} {vehicle.model}</p>
                              )}
                              {vehicle.year && (
                                <p>ปี {vehicle.year}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">ยังไม่มีข้อมูลรถ</p>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        เพิ่มรถ
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
