'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Receipt,
  Settings,
  BarChart3,
  CheckCircle
} from 'lucide-react';
import ReceiptList from '@/components/ReceiptList';
import ReceiptFormatManager from '@/components/ReceiptFormatManager';
import SummaryReport from '@/components/SummaryReport';

interface AdminDashboardProps {
  // Add props here if needed
}

export default function AdminDashboard({ }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('receipts');
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // const handleReceiptAction = async (receiptId: string, action: 'approve' | 'reject', notes?: string) => {
  //   try {
  //     const token = localStorage.getItem('auth-token');
  //     const response = await fetch('/api/admin/receipts/update', {
  //       method: 'PUT',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Authorization': `Bearer ${token}`
  //       },
  //       body: JSON.stringify({
  //         receiptId,
  //         status: action === 'approve' ? 'approved' : 'rejected',
  //         adminNotes: notes
  //       })
  //     });

  //     const data = await response.json();

  //     if (response.ok) {
  //       alert(`ใบเสร็จ${action === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ'}สำเร็จ!`);
  //       // Refresh the receipt list
  //       window.location.reload();
  //     } else {
  //       alert(data.error || 'เกิดข้อผิดพลาด');
  //     }
  //   } catch (error) {
  //     console.error('Error:', error);
  //     alert('เกิดข้อผิดพลาดในการดำเนินการ');
  //   }
  // };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">แผงควบคุมแอดมิน</h1>
              <p className="text-sm text-gray-600">ระบบจัดการขายไม้</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-600">แอดมิน</p>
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
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="receipts">จัดการใบเสร็จ</TabsTrigger>
            <TabsTrigger value="verify">ยืนยันข้อมูล</TabsTrigger>
            <TabsTrigger value="formats">ฟอร์แมทใบเสร็จ</TabsTrigger>
            <TabsTrigger value="reports">รายงานสรุป</TabsTrigger>
            <TabsTrigger value="settings">การตั้งค่า</TabsTrigger>
          </TabsList>

          <TabsContent value="receipts" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">จัดการใบเสร็จ</h2>
                <div className="flex gap-2">
                  <Badge variant="secondary">รอตรวจสอบ</Badge>
                  <Badge variant="default" className="bg-green-500">อนุมัติ</Badge>
                  <Badge variant="destructive">ปฏิเสธ</Badge>
                </div>
              </div>

              <ReceiptList isAdmin={true} />
            </div>
          </TabsContent>

          <TabsContent value="verify" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">ยืนยันข้อมูลใบเสร็จ</h2>
                <Button onClick={() => window.open('/admin/verify-receipt', '_blank')}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  เปิดหน้ายืนยันข้อมูล
                </Button>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>ระบบยืนยันข้อมูลใบเสร็จ</CardTitle>
                  <CardDescription>
                    อัพโหลดรูปภาพและยืนยันข้อมูลก่อนบันทึกลงฐานข้อมูล
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    ใช้ระบบยืนยันข้อมูลเพื่อตรวจสอบและแก้ไขข้อมูลที่ประมวลผลจากรูปภาพใบเสร็จ
                  </p>
                  <Button onClick={() => window.open('/admin/verify-receipt', '_blank')}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    ไปยังหน้ายืนยันข้อมูล
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="formats" className="mt-6">
            <ReceiptFormatManager />
          </TabsContent>

          <TabsContent value="reports" className="mt-6">
            <SummaryReport isAdmin={true} />
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    การตั้งค่าระบบ
                  </CardTitle>
                  <CardDescription>
                    จัดการการตั้งค่าต่างๆ ของระบบ
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">การตั้งค่า OCR</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        ปรับแต่งการตั้งค่าสำหรับการอ่านข้อความจากใบเสร็จ
                      </p>
                      <Button variant="outline" size="sm">
                        ตั้งค่า OCR
                      </Button>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">การตั้งค่าการแจ้งเตือน</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        จัดการการแจ้งเตือนเมื่อมีใบเสร็จใหม่
                      </p>
                      <Button variant="outline" size="sm">
                        ตั้งค่าการแจ้งเตือน
                      </Button>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">การสำรองข้อมูล</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        สร้างสำรองข้อมูลและกู้คืนข้อมูล
                      </p>
                      <Button variant="outline" size="sm">
                        สำรองข้อมูล
                      </Button>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">การตั้งค่าผู้ใช้</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        จัดการผู้ใช้และสิทธิ์การเข้าถึง
                      </p>
                      <Button variant="outline" size="sm">
                        จัดการผู้ใช้
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>สถิติระบบ</CardTitle>
                  <CardDescription>
                    ข้อมูลสถิติการใช้งานระบบ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-blue-600">12</p>
                      <p className="text-sm text-gray-600">ผู้ขายทั้งหมด</p>
                    </div>

                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <Receipt className="w-8 h-8 text-green-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-green-600">156</p>
                      <p className="text-sm text-gray-600">ใบเสร็จทั้งหมด</p>
                    </div>

                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <BarChart3 className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-purple-600">฿2.5M</p>
                      <p className="text-sm text-gray-600">ยอดขายรวม</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
