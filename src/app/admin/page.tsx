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
  Plus,
  TrendingUp,
  Package,
  DollarSign,
  Calendar,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { withPageAuth } from '@/lib/auth-hooks';

interface AdminDashboardProps {
  // Add props here if needed
}

function AdminDashboard({ }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [stats, setStats] = useState({
    totalPurchases: 0,
    totalAmount: 0,
    totalSellers: 0,
    todayPurchases: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Mock data for now
    setStats({
      totalPurchases: 156,
      totalAmount: 2450000,
      totalSellers: 23,
      todayPurchases: 8
    });
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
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
                <p className="text-sm text-gray-600">แดชบอร์ดแอดมิน</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                แอดมิน
              </Badge>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm shadow-sm">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>ภาพรวม</span>
            </TabsTrigger>
            <TabsTrigger value="purchases" className="flex items-center space-x-2">
              <Receipt className="w-4 h-4" />
              <span>จัดการการซื้อไม้</span>
            </TabsTrigger>
            <TabsTrigger value="sellers" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>จัดการผู้ขาย</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>การตั้งค่า</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">การซื้อไม้ทั้งหมด</p>
                      <p className="text-3xl font-bold">{stats.totalPurchases}</p>
                    </div>
                    <div className="p-3 bg-blue-400/20 rounded-full">
                      <Receipt className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">ยอดซื้อรวม</p>
                      <p className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</p>
                    </div>
                    <div className="p-3 bg-green-400/20 rounded-full">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">ผู้ขายทั้งหมด</p>
                      <p className="text-3xl font-bold">{stats.totalSellers}</p>
                    </div>
                    <div className="p-3 bg-purple-400/20 rounded-full">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">ซื้อวันนี้</p>
                      <p className="text-3xl font-bold">{stats.todayPurchases}</p>
                    </div>
                    <div className="p-3 bg-orange-400/20 rounded-full">
                      <Calendar className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span>การดำเนินการด่วน</span>
                </CardTitle>
                <CardDescription>
                  เข้าถึงฟีเจอร์หลักได้อย่างรวดเร็ว
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link href="/wood-purchase">
                    <Button className="w-full h-20 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transition-all duration-200">
                      <div className="flex flex-col items-center space-y-2">
                        <Plus className="w-6 h-6" />
                        <span className="font-medium">ซื้อไม้ใหม่</span>
                      </div>
                    </Button>
                  </Link>

                  <Link href="/wood-purchases">
                    <Button variant="outline" className="w-full h-20 border-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200">
                      <div className="flex flex-col items-center space-y-2">
                        <Receipt className="w-6 h-6 text-blue-600" />
                        <span className="font-medium text-blue-700">ดูรายการซื้อไม้</span>
                      </div>
                    </Button>
                  </Link>

                  <Link href="/purchase-dashboard">
                    <Button variant="outline" className="w-full h-20 border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
                      <div className="flex flex-col items-center space-y-2">
                        <BarChart3 className="w-6 h-6 text-purple-600" />
                        <span className="font-medium text-purple-700">สถิติการซื้อ</span>
                      </div>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle>กิจกรรมล่าสุด</CardTitle>
                <CardDescription>
                  การซื้อไม้ที่เพิ่งเกิดขึ้น
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-100 rounded-full">
                          <Receipt className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">การซื้อไม้ #{item}</p>
                          <p className="text-sm text-gray-600">ผู้ขาย: นายสมชาย ใจดี</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{formatCurrency(15000)}</p>
                        <p className="text-sm text-gray-500">เมื่อ 2 ชั่วโมงที่แล้ว</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="purchases" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle>จัดการการซื้อไม้</CardTitle>
                <CardDescription>
                  จัดการข้อมูลการซื้อไม้ทั้งหมด
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Link href="/wood-purchase">
                    <Button className="w-full h-24 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <Plus className="w-8 h-8" />
                        <div className="text-left">
                          <p className="font-semibold text-lg">เพิ่มการซื้อไม้ใหม่</p>
                          <p className="text-green-100">สร้างรายการซื้อไม้ใหม่</p>
                        </div>
                      </div>
                    </Button>
                  </Link>

                  <Link href="/wood-purchases">
                    <Button variant="outline" className="w-full h-24 border-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <Receipt className="w-8 h-8 text-blue-600" />
                        <div className="text-left">
                          <p className="font-semibold text-lg text-blue-700">ดูรายการซื้อไม้</p>
                          <p className="text-blue-600">จัดการข้อมูลการซื้อไม้ทั้งหมด</p>
                        </div>
                      </div>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sellers" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle>จัดการผู้ขาย</CardTitle>
                <CardDescription>
                  จัดการข้อมูลผู้ขายไม้
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">ฟีเจอร์จัดการผู้ขายจะเปิดใช้งานเร็วๆ นี้</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle>การตั้งค่า</CardTitle>
                <CardDescription>
                  จัดการการตั้งค่าระบบ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Settings className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium">การตั้งค่า Document AI</p>
                        <p className="text-sm text-gray-600">จัดการการตั้งค่า OCR</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Users className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium">การตั้งค่าผู้ใช้</p>
                        <p className="text-sm text-gray-600">จัดการบัญชีผู้ใช้</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default withPageAuth(AdminDashboard, 'admin');
