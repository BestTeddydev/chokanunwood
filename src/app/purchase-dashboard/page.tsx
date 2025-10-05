'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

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

export default function PurchaseDashboardPage() {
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
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8 text-red-500">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <p>ไม่พบข้อมูลสถิติ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard การซื้อไม้</h1>
        <div className="flex gap-2">
          <Link href="/wood-purchase">
            <Button>เพิ่มการซื้อไม้ใหม่</Button>
          </Link>
          <Link href="/wood-purchases">
            <Button variant="outline">ดูรายการทั้งหมด</Button>
          </Link>
        </div>
      </div>

      {/* ตัวกรองวันที่ */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">ตัวกรองข้อมูล</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="startDate">วันที่เริ่มต้น</Label>
            <Input
              id="startDate"
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="endDate">วันที่สิ้นสุด</Label>
            <Input
              id="endDate"
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={handleDateFilter}>กรองข้อมูล</Button>
            <Button variant="outline" onClick={clearDateFilter}>ล้างตัวกรอง</Button>
          </div>
        </div>
      </Card>

      {/* สถิติหลัก */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {stats.totalPurchases.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">จำนวนการซื้อทั้งหมด</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatCurrency(stats.totalAmount)}
            </div>
            <div className="text-sm text-gray-600">ยอดเงินรวม</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {formatWeight(stats.totalWeight)}
            </div>
            <div className="text-sm text-gray-600">น้ำหนักรวม</div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {formatCurrency(stats.averageAmount)}
            </div>
            <div className="text-sm text-gray-600">ยอดเงินเฉลี่ยต่อครั้ง</div>
          </div>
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
  );
}
