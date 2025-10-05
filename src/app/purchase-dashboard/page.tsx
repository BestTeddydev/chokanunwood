'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Package,
  Calendar,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { withPageAuth } from '@/lib/auth-hooks';

interface PurchaseStats {
  totalPurchases: number;
  totalAmount: number;
  totalWeight: number;
  averageAmount: number;
  averageWeight: number;
  topSellers: Array<{
    sellerId: string;
    sellerName: string;
    licensePlate: string;
    totalPurchases: number;
    totalAmount: number;
    totalWeight: number;
  }>;
  dailyStats: Array<{
    date: string;
    purchases: number;
    amount: number;
    weight: number;
  }>;
  monthlyStats: Array<{
    month: string;
    purchases: 0;
    amount: number;
    weight: number;
  }>;
  recentPurchases: Array<{
    _id: string;
    sellerId: {
      name: string;
      licensePlate: string;
    };
    receiptNumber: string;
    amount: number;
    netWeight: number;
    createdAt: string;
  }>;
}

function PurchaseDashboardPage() {
  const [stats, setStats] = useState<PurchaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  // ดึงสถิติ
  const fetchStats = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dateRange.startDate) params.append('startDate', dateRange.startDate);
      if (dateRange.endDate) params.append('endDate', dateRange.endDate);

      const response = await fetch(`/api/purchase-statistics?${params}`);
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const formatWeight = (weight: number) => {
    return new Intl.NumberFormat('th-TH').format(weight) + ' กก.';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH');
  };

  const handleDateFilter = () => {
    fetchStats();
  };

  const clearDateFilter = () => {
    setDateRange({ startDate: '', endDate: '' });
    fetchStats();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="p-4 bg-red-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <ArrowDownRight className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-lg text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Package className="w-8 h-8 text-gray-600" />
          </div>
          <p className="text-lg text-gray-600">ไม่พบข้อมูลสถิติ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Dashboard การซื้อไม้</h1>
                <p className="text-sm text-gray-600">สถิติและรายงานการซื้อไม้</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchStats}
                className="flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>รีเฟรช</span>
              </Button>
              <Link href="/wood-purchase">
                <Button className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transition-all duration-200">
                  <Package className="w-4 h-4 mr-2" />
                  เพิ่มการซื้อไม้ใหม่
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ตัวกรองวันที่ */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>ตัวกรองข้อมูล</span>
            </CardTitle>
            <CardDescription>
              เลือกช่วงวันที่เพื่อดูสถิติเฉพาะช่วงเวลาที่ต้องการ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="startDate" className="text-sm font-medium text-gray-700">วันที่เริ่มต้น</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="endDate" className="text-sm font-medium text-gray-700">วันที่สิ้นสุด</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div className="flex items-end gap-2">
                <Button
                  onClick={handleDateFilter}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  กรองข้อมูล
                </Button>
                <Button
                  variant="outline"
                  onClick={clearDateFilter}
                  className="border-gray-300 hover:bg-gray-50"
                >
                  ล้างตัวกรอง
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* สถิติหลัก */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">การซื้อไม้ทั้งหมด</p>
                  <p className="text-3xl font-bold">{stats.totalPurchases.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-blue-400/20 rounded-full">
                  <Package className="w-6 h-6" />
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
                  <p className="text-purple-100 text-sm font-medium">น้ำหนักรวม</p>
                  <p className="text-2xl font-bold">{formatWeight(stats.totalWeight)}</p>
                </div>
                <div className="p-3 bg-purple-400/20 rounded-full">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">ยอดเฉลี่ยต่อรายการ</p>
                  <p className="text-2xl font-bold">{formatCurrency(stats.averageAmount)}</p>
                </div>
                <div className="p-3 bg-orange-400/20 rounded-full">
                  <BarChart3 className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* รายละเอียดสถิติ */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
            <TabsTrigger value="sellers">ผู้ขาย</TabsTrigger>
            <TabsTrigger value="daily">รายวัน</TabsTrigger>
            <TabsTrigger value="recent">ล่าสุด</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* สถิติรายเดือน */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">สถิติรายเดือน</h3>
                <div className="space-y-3">
                  {stats.monthlyStats.map((month) => (
                    <div key={month.month} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <div className="font-semibold">{month.month}</div>
                        <div className="text-sm text-gray-600">{month.purchases} ครั้ง</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(month.amount)}</div>
                        <div className="text-sm text-gray-600">{formatWeight(month.weight)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* สถิติรายวัน */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">สถิติรายวัน (30 วันล่าสุด)</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {stats.dailyStats.map((day) => (
                    <div key={day.date} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <div className="font-semibold">{formatDate(day.date)}</div>
                        <div className="text-sm text-gray-600">{day.purchases} ครั้ง</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(day.amount)}</div>
                        <div className="text-sm text-gray-600">{formatWeight(day.weight)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sellers" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">ผู้ขายที่ขายมากที่สุด</h3>
              <div className="space-y-3">
                {stats.topSellers.map((seller, index) => (
                  <div key={seller.sellerId} className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">#{index + 1}</Badge>
                      <div>
                        <div className="font-semibold">{seller.sellerName}</div>
                        <div className="text-sm text-gray-600">ทะเบียน: {seller.licensePlate}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(seller.totalAmount)}</div>
                      <div className="text-sm text-gray-600">
                        {seller.totalPurchases} ครั้ง • {formatWeight(seller.totalWeight)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="daily" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">สถิติรายวัน</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-2 text-left">วันที่</th>
                      <th className="border border-gray-300 p-2 text-center">จำนวนครั้ง</th>
                      <th className="border border-gray-300 p-2 text-center">ยอดเงิน</th>
                      <th className="border border-gray-300 p-2 text-center">น้ำหนัก</th>
                      <th className="border border-gray-300 p-2 text-center">เฉลี่ยต่อครั้ง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.dailyStats.map((day) => (
                      <tr key={day.date}>
                        <td className="border border-gray-300 p-2">{formatDate(day.date)}</td>
                        <td className="border border-gray-300 p-2 text-center">{day.purchases}</td>
                        <td className="border border-gray-300 p-2 text-center">{formatCurrency(day.amount)}</td>
                        <td className="border border-gray-300 p-2 text-center">{formatWeight(day.weight)}</td>
                        <td className="border border-gray-300 p-2 text-center">
                          {day.purchases > 0 ? formatCurrency(day.amount / day.purchases) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="recent" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">การซื้อล่าสุด</h3>
              <div className="space-y-3">
                {stats.recentPurchases.map((purchase) => (
                  <div key={purchase._id} className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <div>
                      <div className="font-semibold">{purchase.sellerId.name}</div>
                      <div className="text-sm text-gray-600">
                        ทะเบียน: {purchase.sellerId.licensePlate} • เลขที่: {purchase.receiptNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(purchase.createdAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(purchase.amount)}</div>
                      <div className="text-sm text-gray-600">{formatWeight(purchase.netWeight)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default withPageAuth(PurchaseDashboardPage, 'admin');
