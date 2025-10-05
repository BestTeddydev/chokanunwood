'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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

interface WoodPurchase {
  _id: string;
  sellerId: WoodSeller;
  timeIn: string;
  timeOut: string;
  receiptNumber: string;
  weightIn: number;
  weightOut: number;
  netWeight: number;
  deductWeight: number;
  remainingWeight: number;
  price: number;
  deductMoney: number;
  amount: number;
  balance: number;
  receiptImage?: string;
  notes?: string;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

function WoodPurchasesPage() {
  const [purchases, setPurchases] = useState<WoodPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchLicensePlate, setSearchLicensePlate] = useState('');

  // ดึงรายการซื้อไม้
  const fetchPurchases = async (pageNum: number = 1, licensePlate?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: '10'
      });

      if (licensePlate) {
        params.append('licensePlate', licensePlate);
      }

      const response = await fetch(`/api/wood-purchases?${params}`);
      const data = await response.json();

      if (response.ok) {
        setPurchases(data.purchases);
        setTotalPages(data.totalPages);
        setPage(data.currentPage);
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error('Error fetching purchases:', error);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleSearch = () => {
    fetchPurchases(1, searchLicensePlate);
  };

  const handlePageChange = (newPage: number) => {
    fetchPurchases(newPage, searchLicensePlate);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">เสร็จสิ้น</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">รอดำเนินการ</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">ยกเลิก</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">รายการซื้อไม้</h1>
        <Link href="/wood-purchase">
          <Button>เพิ่มการซื้อไม้ใหม่</Button>
        </Link>
      </div>

      {/* ค้นหา */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">ค้นหา</h2>
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="searchLicensePlate">ทะเบียนรถ</Label>
            <Input
              id="searchLicensePlate"
              value={searchLicensePlate}
              onChange={(e) => setSearchLicensePlate(e.target.value.toUpperCase())}
              placeholder="เช่น กข-1234"
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleSearch} disabled={loading}>
              ค้นหา
            </Button>
          </div>
        </div>
      </Card>

      {/* รายการซื้อไม้ */}
      {loading ? (
        <div className="text-center py-8">
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">
          <p>{error}</p>
        </div>
      ) : purchases.length === 0 ? (
        <div className="text-center py-8">
          <p>ไม่พบข้อมูลการซื้อไม้</p>
        </div>
      ) : (
        <div className="space-y-4">
          {purchases.map((purchase) => (
            <Card key={purchase._id} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* ข้อมูลคนขาย */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">ข้อมูลคนขาย</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>ชื่อ:</strong> {purchase.sellerId.name}</p>
                    <p><strong>ทะเบียนรถ:</strong> {purchase.sellerId.licensePlate}</p>
                    <p><strong>รหัสบัตรประชาชน:</strong> {purchase.sellerId.idCard}</p>
                  </div>
                </div>

                {/* ข้อมูลเวลา */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">ข้อมูลเวลา</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>เวลารถเข้า:</strong> {formatDate(purchase.timeIn)}</p>
                    <p><strong>เวลารถออก:</strong> {formatDate(purchase.timeOut)}</p>
                    <p><strong>เลขที่ใบเสร็จ:</strong> {purchase.receiptNumber}</p>
                  </div>
                </div>

                {/* ข้อมูลน้ำหนัก */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">ข้อมูลน้ำหนัก</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>น้ำหนักเข้า:</strong> {purchase.weightIn.toLocaleString()} กก.</p>
                    <p><strong>น้ำหนักออก:</strong> {purchase.weightOut.toLocaleString()} กก.</p>
                    <p><strong>น้ำหนักสุทธิ:</strong> {purchase.netWeight.toLocaleString()} กก.</p>
                    <p><strong>น้ำหนักคงเหลือ:</strong> {purchase?.remainingWeight?.toLocaleString()} กก.</p>
                    {purchase.deductWeight > 0 && (
                      <p><strong>หักน้ำหนัก:</strong> {purchase.deductWeight.toLocaleString()} กก.</p>
                    )}
                  </div>
                </div>

                {/* ข้อมูลการเงิน */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">ข้อมูลการเงิน</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>ราคา:</strong> {formatCurrency(purchase.price)}/กก.</p>
                    <p><strong>เป็นเงิน:</strong> {formatCurrency(purchase.amount)}</p>
                    <p><strong>คงเหลือ:</strong> {formatCurrency(purchase.balance)}</p>
                    {purchase.deductMoney > 0 && (
                      <p><strong>หักเงิน:</strong> {formatCurrency(purchase.deductMoney)}</p>
                    )}
                    <div className="mt-2">
                      {getStatusBadge(purchase.status)}
                    </div>
                  </div>
                </div>
              </div>

              {/* หมายเหตุและรูปภาพ */}
              {(purchase.notes || purchase.receiptImage) && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {purchase.notes && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">หมายเหตุ</h4>
                        <p className="text-sm text-gray-600">{purchase.notes}</p>
                      </div>
                    )}
                    {purchase.receiptImage && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">รูปภาพใบเสร็จ</h4>
                        <img
                          src={purchase.receiptImage}
                          alt="ใบเสร็จ"
                          className="w-32 h-32 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* วันที่สร้าง */}
              <div className="mt-4 pt-4 border-t text-xs text-gray-500">
                สร้างเมื่อ: {formatDate(purchase.createdAt)}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-6">
          <Button
            variant="outline"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1 || loading}
          >
            ก่อนหน้า
          </Button>

          <span className="px-4 py-2 text-sm">
            หน้า {page} จาก {totalPages}
          </span>

          <Button
            variant="outline"
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages || loading}
          >
            ถัดไป
          </Button>
        </div>
      )}
    </div>
  );
}

export default withPageAuth(WoodPurchasesPage, 'admin');
