'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Users } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  createdAt: string;
}

export default function DevUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/dev/users');
      const data = await response.json();

      if (response.ok) {
        setUsers(data.users);
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await fetch('/api/dev/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
      });

      const data = await response.json();

      if (response.ok) {
        alert('สร้างยูสเซอร์แอดมินสำเร็จ!');
        setNewUser({ name: '', email: '', password: '' });
        fetchUsers();
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการสร้างยูสเซอร์');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบยูสเซอร์นี้?')) {
      return;
    }

    try {
      const response = await fetch(`/api/dev/users?id=${userId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
        alert('ลบยูสเซอร์สำเร็จ!');
        fetchUsers();
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการลบยูสเซอร์');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Developer Tools</h1>
              <p className="text-sm text-gray-600">จัดการยูสเซอร์แอดมิน</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
                Developer Only
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* สร้างยูสเซอร์ใหม่ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-green-500" />
                สร้างยูสเซอร์แอดมินใหม่
              </CardTitle>
              <CardDescription>
                สร้างบัญชีแอดมินใหม่สำหรับระบบ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <Label htmlFor="name">ชื่อ-นามสกุล</Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                    required
                    placeholder="ชื่อ-นามสกุล"
                  />
                </div>

                <div>
                  <Label htmlFor="email">อีเมล</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                    required
                    placeholder="admin@example.com"
                  />
                </div>

                <div>
                  <Label htmlFor="password">รหัสผ่าน</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                    required
                    placeholder="รหัสผ่าน"
                  />
                </div>

                <Button type="submit" disabled={creating} className="w-full">
                  {creating ? 'กำลังสร้าง...' : 'สร้างยูสเซอร์แอดมิน'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* รายการยูสเซอร์ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                รายการยูสเซอร์แอดมิน
              </CardTitle>
              <CardDescription>
                จัดการยูสเซอร์แอดมินทั้งหมด
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {users.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">ยังไม่มียูสเซอร์</p>
                ) : (
                  users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-xs text-gray-500">
                          สร้างเมื่อ: {new Date(user.createdAt).toLocaleDateString('th-TH')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">แอดมิน</Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* คำแนะนำ */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>คำแนะนำสำหรับนักพัฒนา</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• ระบบนี้ใช้สำหรับสร้างยูสเซอร์แอดมินเท่านั้น</p>
              <p>• ไม่มีระบบลงทะเบียนสำหรับผู้ใช้ทั่วไป</p>
              <p>• นักพัฒนาเท่านั้นที่สามารถเข้าถึงหน้านี้ได้</p>
              <p>• ยูสเซอร์ที่สร้างจะเป็นแอดมินทั้งหมด</p>
              <p>• หลังจากสร้างยูสเซอร์แล้ว ให้แอดมินเข้าสู่ระบบที่หน้า /auth</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
