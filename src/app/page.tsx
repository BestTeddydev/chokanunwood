import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ระบบขายไม้
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            ระบบจัดการการขายไม้ที่ครบครัน พร้อมระบบ OCR สำหรับอ่านใบเสร็จ
            และการสรุปรายรับ-รายจ่ายอัตโนมัติ
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-green-600">สำหรับผู้ขาย</CardTitle>
              <CardDescription>
                ลงทะเบียนและจัดการข้อมูลธุรกิจของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• ลงทะเบียนข้อมูลธุรกิจและรถ</li>
                <li>• อัพโหลดใบเสร็จรับเงิน</li>
                <li>• ดูสรุปรายรับ-รายจ่าย</li>
                <li>• จัดการข้อมูลส่วนตัว</li>
              </ul>
              <div className="flex gap-2">
                <Link href="/auth" className="flex-1">
                  <Button className="w-full">เข้าสู่ระบบ</Button>
                </Link>
                <Link href="/seller-registration" className="flex-1">
                  <Button variant="outline" className="w-full">ลงทะเบียน</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-orange-600">ระบบซื้อไม้</CardTitle>
              <CardDescription>
                จัดการการซื้อไม้และข้อมูลคนขาย
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• ค้นหาคนขายไม้ด้วยทะเบียนรถ</li>
                <li>• สร้างข้อมูลคนขายไม้ใหม่</li>
                <li>• บันทึกข้อมูลการซื้อไม้</li>
                <li>• ใช้ Document AI อ่านใบเสร็จอัตโนมัติ</li>
              </ul>
              <div className="flex gap-2">
                <Link href="/wood-purchase" className="flex-1">
                  <Button className="w-full">ซื้อไม้ใหม่</Button>
                </Link>
                <Link href="/wood-purchases" className="flex-1">
                  <Button variant="outline" className="w-full">ดูรายการ</Button>
                </Link>
              </div>
              <Link href="/purchase-dashboard" className="block">
                <Button variant="outline" className="w-full">Dashboard</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-blue-600">สำหรับแอดมิน</CardTitle>
              <CardDescription>
                จัดการระบบและตรวจสอบใบเสร็จ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• ตรวจสอบและอนุมัติใบเสร็จ</li>
                <li>• ตั้งค่าฟอร์แมทใบเสร็จ</li>
                <li>• ดูรายงานสรุปทั้งหมด</li>
                <li>• จัดการผู้ใช้และผู้ขาย</li>
              </ul>
              <Link href="/auth" className="block">
                <Button className="w-full">เข้าสู่ระบบแอดมิน</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">
            ฟีเจอร์หลัก
          </h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-7xl mx-auto">
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <div className="text-3xl mb-4">📄</div>
              <h3 className="font-semibold mb-2">OCR อัตโนมัติ</h3>
              <p className="text-sm text-gray-600">
                อ่านข้อความจากใบเสร็จอัตโนมัติด้วยเทคโนโลยี OCR
              </p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <div className="text-3xl mb-4">🔍</div>
              <h3 className="font-semibold mb-2">เปรียบเทียบ OCR</h3>
              <p className="text-sm text-gray-600">
                เปรียบเทียบผลลัพธ์ระหว่าง Vision API และ Document AI
              </p>
              <Link href="/ocr-comparison" className="block mt-3">
                <Button variant="outline" size="sm" className="w-full">ทดสอบ OCR</Button>
              </Link>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <div className="text-3xl mb-4">📊</div>
              <h3 className="font-semibold mb-2">รายงานสรุป</h3>
              <p className="text-sm text-gray-600">
                สรุปรายรับ-รายจ่ายอัตโนมัติจากข้อมูลใบเสร็จ
              </p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <div className="text-3xl mb-4">⚙️</div>
              <h3 className="font-semibold mb-2">ตั้งค่าฟอร์แมท</h3>
              <p className="text-sm text-gray-600">
                ปรับแต่งรูปแบบการอ่านใบเสร็จตามความต้องการ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}