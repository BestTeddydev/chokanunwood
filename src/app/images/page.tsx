'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  Image as ImageIcon,
  BarChart3,
  Settings
} from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import ImageList from '@/components/ImageList';

export default function ImageManagementPage() {
  const [activeTab, setActiveTab] = useState('upload');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">จัดการรูปภาพและสถิติ</h1>
              <p className="text-sm text-gray-600">อัพโหลดรูปภาพและดูสถิติการประมวลผล</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">อัพโหลดรูปภาพ</TabsTrigger>
            <TabsTrigger value="images">รายการรูปภาพ</TabsTrigger>
            <TabsTrigger value="statistics">สถิติและรายงาน</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-6">
            <ImageUpload />
          </TabsContent>

          <TabsContent value="images" className="mt-6">
            <ImageList isAdmin={false} />
          </TabsContent>

          <TabsContent value="statistics" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    สถิติการประมวลผล
                  </CardTitle>
                  <CardDescription>
                    ข้อมูลสถิติการประมวลผลรูปภาพและ OCR
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ImageList isAdmin={false} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    การตั้งค่า OCR
                  </CardTitle>
                  <CardDescription>
                    ปรับแต่งการตั้งค่าสำหรับการประมวลผล OCR
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold">การตั้งค่าภาษา</h4>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input type="checkbox" defaultChecked className="mr-2" />
                          ภาษาไทย
                        </label>
                        <label className="flex items-center">
                          <input type="checkbox" defaultChecked className="mr-2" />
                          ภาษาอังกฤษ
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-semibold">การตั้งค่าคุณภาพ</h4>
                      <div className="space-y-2">
                        <label className="block">
                          <span className="text-sm text-gray-600">ความละเอียดขั้นต่ำ</span>
                          <select className="w-full mt-1 p-2 border rounded">
                            <option value="300">300 DPI</option>
                            <option value="600" selected>600 DPI</option>
                            <option value="1200">1200 DPI</option>
                          </select>
                        </label>

                        <label className="block">
                          <span className="text-sm text-gray-600">ความเชื่อมั่นขั้นต่ำ</span>
                          <select className="w-full mt-1 p-2 border rounded">
                            <option value="50">50%</option>
                            <option value="70" selected>70%</option>
                            <option value="80">80%</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                      บันทึกการตั้งค่า
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50">
                      รีเซ็ต
                    </button>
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
