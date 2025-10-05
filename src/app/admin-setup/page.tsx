'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, AlertCircle, UserPlus } from 'lucide-react';

export default function AdminSetupPage() {
  const [formData, setFormData] = useState({
    email: 'admin@chokanunwood.com',
    password: 'admin123',
    name: 'แอดมินระบบ'
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setResult({ success: true, data });
      } else {
        setResult({ success: false, error: data.error, admin: data.admin });
      }
    } catch (error) {
      console.error('Error:', error);
      setResult({ success: false, error: 'เกิดข้อผิดพลาดในการสร้างแอดมิน' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <UserPlus className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h2 className="text-3xl font-extrabold text-gray-900">
            ตั้งค่าแอดมินคนแรก
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            สร้างบัญชีแอดมินสำหรับจัดการระบบ
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>ข้อมูลแอดมิน</CardTitle>
            <CardDescription>
              กรอกข้อมูลสำหรับสร้างบัญชีแอดมินคนแรก
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">ชื่อ-นามสกุล</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="ชื่อ-นามสกุล"
                />
              </div>

              <div>
                <Label htmlFor="email">อีเมล</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="admin@example.com"
                />
              </div>

              <div>
                <Label htmlFor="password">รหัสผ่าน</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="รหัสผ่าน"
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'กำลังสร้างแอดมิน...' : 'สร้างแอดมิน'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result */}
        {result && (
          <Card>
            <CardContent className="p-6">
              {result.success ? (
                <div className="text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-green-600 mb-2">
                    สร้างแอดมินสำเร็จ!
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>ชื่อ:</strong> {result.data.admin.name}</p>
                    <p><strong>อีเมล:</strong> {result.data.admin.email}</p>
                    <p><strong>บทบาท:</strong> {result.data.admin.role}</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <Button
                      onClick={() => window.location.href = '/auth'}
                      className="w-full"
                    >
                      ไปยังหน้าลงทะเบียน/เข้าสู่ระบบ
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = '/admin'}
                      className="w-full"
                    >
                      ไปยังหน้าแอดมิน
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-red-600 mb-2">
                    ไม่สามารถสร้างแอดมินได้
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {result.error}
                  </p>
                  {result.admin && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>แอดมินที่มีอยู่:</strong><br />
                        ชื่อ: {result.admin.name}<br />
                        อีเมล: {result.admin.email}
                      </p>
                    </div>
                  )}
                  <div className="mt-4">
                    <Button
                      onClick={() => window.location.href = '/auth'}
                      className="w-full"
                    >
                      ไปยังหน้าลงทะเบียน/เข้าสู่ระบบ
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>คำแนะนำ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600 space-y-2">
              <p>• หลังจากสร้างแอดมินแล้ว คุณสามารถเข้าสู่ระบบได้ทันที</p>
              <p>• แอดมินสามารถจัดการผู้ใช้และตรวจสอบใบเสร็จได้</p>
              <p>• หากมีแอดมินอยู่แล้ว ระบบจะไม่ให้สร้างใหม่</p>
              <p>• ข้อมูลเริ่มต้นจะถูกตั้งค่าอัตโนมัติ</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
