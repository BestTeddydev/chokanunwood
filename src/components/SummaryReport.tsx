'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  Receipt, 
  DollarSign, 
  Calendar,
  Download,
  Filter
} from 'lucide-react';

interface SummaryReportProps {
  isAdmin?: boolean;
}

interface SummaryData {
  summary: {
    totalReceipts: number;
    totalAmount: number;
    totalTax: number;
    totalSubtotal: number;
    averageReceiptAmount: number;
  };
  monthlyStats: Array<{
    month: string;
    receipts: number;
    totalAmount: number;
    totalTax: number;
    totalSubtotal: number;
  }>;
  dailyStats: Array<{
    day: string;
    receipts: number;
    totalAmount: number;
  }>;
  sellerStats?: Array<{
    sellerId: string;
    sellerName: string;
    receipts: number;
    totalAmount: number;
  }>;
  receipts: Array<{
    id: string;
    receiptNumber: string;
    sellerName?: string;
    totalAmount: number;
    tax: number;
    subtotal: number;
    date: string;
    items: Array<{
      name: string;
      quantity: number;
      price: number;
      total: number;
    }>;
  }>;
}

export default function SummaryReport({ isAdmin = false }: SummaryReportProps) {
  const [data, setData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    sellerId: ''
  });

  useEffect(() => {
    fetchSummaryData();
  }, []);

  const fetchSummaryData = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      const params = new URLSearchParams();
      
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.sellerId) params.append('sellerId', filters.sellerId);

      const response = await fetch(`/api/reports/summary?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (response.ok) {
        setData(result);
      } else {
        console.error('Error fetching summary:', result.error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    setLoading(true);
    fetchSummaryData();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatMonth = (monthString: string) => {
    const [year, month] = monthString.split('-');
    return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">กำลังโหลดรายงาน...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-600">ไม่พบข้อมูลรายงาน</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">รายงานสรุป</h2>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            ส่งออก
          </Button>
        </div>
      </div>

      {/* ฟิลเตอร์ */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            ตัวกรองข้อมูล
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="startDate">วันที่เริ่มต้น</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">วันที่สิ้นสุด</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={applyFilters} className="w-full">
                <Filter className="w-4 h-4 mr-2" />
                กรองข้อมูล
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* สรุปภาพรวม */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">จำนวนใบเสร็จ</p>
                <p className="text-2xl font-bold">{data.summary.totalReceipts}</p>
              </div>
              <Receipt className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">ยอดรวมทั้งหมด</p>
                <p className="text-2xl font-bold">{formatCurrency(data.summary.totalAmount)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">ภาษีรวม</p>
                <p className="text-2xl font-bold">{formatCurrency(data.summary.totalTax)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">ยอดเฉลี่ยต่อใบ</p>
                <p className="text-2xl font-bold">{formatCurrency(data.summary.averageReceiptAmount)}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* สถิติรายเดือน */}
      <Card>
        <CardHeader>
          <CardTitle>สถิติรายเดือน</CardTitle>
          <CardDescription>ยอดขายแยกตามเดือน</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.monthlyStats.slice(0, 6).map((month) => (
              <div key={month.month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-semibold">{formatMonth(month.month)}</h3>
                  <p className="text-sm text-gray-600">{month.receipts} ใบเสร็จ</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(month.totalAmount)}</p>
                  <p className="text-sm text-gray-600">ภาษี: {formatCurrency(month.totalTax)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* สถิติราย seller (สำหรับ admin) */}
      {isAdmin && data.sellerStats && data.sellerStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>สถิติรายผู้ขาย</CardTitle>
            <CardDescription>ยอดขายแยกตามผู้ขาย</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.sellerStats.map((seller) => (
                <div key={seller.sellerId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-semibold">{seller.sellerName}</h3>
                    <p className="text-sm text-gray-600">{seller.receipts} ใบเสร็จ</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(seller.totalAmount)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* รายการใบเสร็จล่าสุด */}
      <Card>
        <CardHeader>
          <CardTitle>ใบเสร็จล่าสุด</CardTitle>
          <CardDescription>รายการใบเสร็จที่อนุมัติแล้ว</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.receipts.slice(0, 10).map((receipt) => (
              <div key={receipt.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">{receipt.receiptNumber}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(receipt.date)}
                    </span>
                    {isAdmin && receipt.sellerName && (
                      <span>{receipt.sellerName}</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(receipt.totalAmount)}</p>
                  <p className="text-sm text-gray-600">
                    {receipt.items.length} รายการ
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
