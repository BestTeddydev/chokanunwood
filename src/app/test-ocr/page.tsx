'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Image as ImageIcon,
  Play,
  CheckCircle,
  AlertCircle,
  Clock,
  Eye,
  RefreshCw,
  Download,
  Settings
} from 'lucide-react';

export default function OCRTestPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showImage, setShowImage] = useState(false);
  const [showRawText, setShowRawText] = useState(false);

  const testOCR = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/test-ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          imagePath: 'reciepr.jpeg'
        })
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      } else {
        setResult({ error: data.error, details: data.details });
      }
    } catch (error) {
      console.error('Error:', error);
      setResult({ error: 'เกิดข้อผิดพลาดในการทดสอบ OCR' });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return <Badge variant="default" className="bg-green-500">สูง</Badge>;
    if (confidence >= 60) return <Badge variant="outline" className="border-yellow-500 text-yellow-600">ปานกลาง</Badge>;
    return <Badge variant="destructive">ต่ำ</Badge>;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <FileText className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ทดสอบ OCR สำหรับใบเสร็จไทย
          </h1>
          <p className="text-gray-600">
            ทดสอบการอ่านข้อความจากรูปภาพใบเสร็จตัวอย่างด้วยระบบ OCR ที่ปรับปรุงแล้ว
          </p>
        </div>

        {/* Test Button */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">รูปภาพตัวอย่าง</h3>
                <p className="text-sm text-gray-600">reciepr.jpeg - ใบเสร็จรูปแบบไทย</p>
                <div className="mt-2 flex gap-2">
                  <Badge variant="outline">ภาษาไทย</Badge>
                  <Badge variant="outline">ภาษาอังกฤษ</Badge>
                  <Badge variant="outline">Tesseract.js</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowImage(!showImage)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {showImage ? 'ซ่อนรูปภาพ' : 'แสดงรูปภาพ'}
                </Button>
                <Button
                  onClick={testOCR}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      กำลังประมวลผล...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      ทดสอบ OCR
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Image Preview */}
        {showImage && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                รูปภาพตัวอย่าง
              </CardTitle>
              <CardDescription>
                ใบเสร็จรูปแบบไทยที่ใช้สำหรับทดสอบ OCR
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <img
                  src="/reciepr.jpeg"
                  alt="Receipt Sample"
                  className="max-w-full max-h-96 object-contain mx-auto border rounded shadow-lg"
                />
                <p className="text-sm text-gray-500 mt-2">
                  รูปภาพใบเสร็จตัวอย่างสำหรับทดสอบระบบ OCR
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {result.error ? (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-red-600 mb-2">
                      เกิดข้อผิดพลาด
                    </h3>
                    <p className="text-gray-600 mb-2">{result.error}</p>
                    {result.details && (
                      <p className="text-sm text-gray-500">{result.details}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* OCR Results Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      สรุปผลการประมวลผล OCR
                    </CardTitle>
                    <CardDescription>
                      ข้อมูลสถิติการอ่านข้อความจากรูปภาพ
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                          {result.ocrResult.confidence.toFixed(1)}%
                        </div>
                        <p className="text-sm text-gray-600">ความเชื่อมั่น OCR</p>
                        <div className="mt-2">
                          {getConfidenceBadge(result.ocrResult.confidence)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-2">
                          {result.ocrResult.wordCount}
                        </div>
                        <p className="text-sm text-gray-600">จำนวนคำที่อ่านได้</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-purple-600 mb-2">
                          {result.ocrResult.lineCount}
                        </div>
                        <p className="text-sm text-gray-600">จำนวนบรรทัด</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Parsed Data */}
                <Card>
                  <CardHeader>
                    <CardTitle>ข้อมูลที่แยกได้จากใบเสร็จ</CardTitle>
                    <CardDescription>
                      ข้อมูลใบเสร็จที่ประมวลผลและแยกออกมาได้
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 text-green-600">ข้อมูลพื้นฐาน</h4>
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600">เลขที่ใบเสร็จ:</span>
                            <span className="font-medium">
                              {result.parsedData.receiptNumber || 'ไม่พบ'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600">วันที่:</span>
                            <span className="font-medium">
                              {result.parsedData.date || 'ไม่พบ'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-2 bg-green-50 rounded border border-green-200">
                            <span className="text-gray-600">ยอดรวม:</span>
                            <span className="font-bold text-lg text-green-600">
                              {formatCurrency(result.parsedData.total)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600">ภาษี:</span>
                            <span className="font-medium">
                              {formatCurrency(result.parsedData.tax)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600">ยอดรวมก่อนภาษี:</span>
                            <span className="font-medium">
                              {formatCurrency(result.parsedData.subtotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3 text-blue-600">รายการสินค้า</h4>
                        {result.parsedData.items && result.parsedData.items.length > 0 ? (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {result.parsedData.items.map((item: any, index: number) => (
                              <div key={index} className="p-3 bg-blue-50 rounded border border-blue-200">
                                <div className="font-medium text-blue-800">{item.name}</div>
                                <div className="text-sm text-blue-600 mt-1">
                                  {item.quantity} ชิ้น × {formatCurrency(item.price)} = {formatCurrency(item.total)}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-4 bg-gray-50 rounded text-center">
                            <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-500 text-sm">ไม่พบรายการสินค้า</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Validation Results */}
                <Card>
                  <CardHeader>
                    <CardTitle>ผลการตรวจสอบความถูกต้อง</CardTitle>
                    <CardDescription>
                      การประเมินความถูกต้องและคุณภาพของข้อมูลที่อ่านได้
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">คะแนนความถูกต้อง</h4>
                        <div className="text-center">
                          <div className={`text-4xl font-bold mb-2 ${result.validationResult.isValid ? 'text-green-600' : 'text-red-600'
                            }`}>
                            {result.validationResult.score.toFixed(1)}%
                          </div>
                          <Badge
                            variant={result.validationResult.isValid ? 'default' : 'destructive'}
                            className={result.validationResult.isValid ? 'bg-green-500' : ''}
                          >
                            {result.validationResult.isValid ? 'ผ่านการตรวจสอบ' : 'ไม่ผ่านการตรวจสอบ'}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3">ปัญหาที่พบ</h4>
                        {result.validationResult.issues && result.validationResult.issues.length > 0 ? (
                          <div className="space-y-2">
                            {result.validationResult.issues.map((issue: string, index: number) => (
                              <div key={index} className="flex items-center gap-2 text-sm text-red-600 p-2 bg-red-50 rounded">
                                <AlertCircle className="w-4 h-4" />
                                <span>{issue}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-sm text-green-600 p-2 bg-green-50 rounded">
                            <CheckCircle className="w-4 h-4" />
                            <span>ไม่พบปัญหา - ข้อมูลครบถ้วนและถูกต้อง</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Raw OCR Text */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>ข้อความดิบจาก OCR</CardTitle>
                        <CardDescription>
                          ข้อความทั้งหมดที่อ่านได้จากรูปภาพ
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setShowRawText(!showRawText)}
                      >
                        {showRawText ? 'ซ่อนข้อความ' : 'แสดงข้อความ'}
                      </Button>
                    </div>
                  </CardHeader>
                  {showRawText && (
                    <CardContent>
                      <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                        <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                          {result.ocrResult.text}
                        </pre>
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* OCR Settings Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      การตั้งค่า OCR ที่ใช้
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-2">ภาษา</h4>
                        <div className="flex gap-2">
                          <Badge variant="outline">ภาษาไทย (tha)</Badge>
                          <Badge variant="outline">ภาษาอังกฤษ (eng)</Badge>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">เทคโนโลยี</h4>
                        <div className="flex gap-2">
                          <Badge variant="outline">Tesseract.js</Badge>
                          <Badge variant="outline">v6.0.1</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>คำแนะนำการใช้งาน</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2 text-green-600">✅ ฟีเจอร์ที่รองรับ</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• อ่านภาษาไทยและอังกฤษ</li>
                  <li>• แยกเลขที่ใบเสร็จ</li>
                  <li>• อ่านวันที่รูปแบบต่างๆ</li>
                  <li>• คำนวณยอดรวมและภาษี</li>
                  <li>• แยกรายการสินค้า</li>
                  <li>• ตรวจสอบความถูกต้อง</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-blue-600">🔧 การปรับปรุง</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• เพิ่มรูปแบบการอ่านภาษาไทย</li>
                  <li>• ปรับปรุงการแยกข้อมูลสินค้า</li>
                  <li>• เพิ่มการตรวจสอบความถูกต้อง</li>
                  <li>• รองรับรูปแบบใบเสร็จไทย</li>
                  <li>• ปรับปรุงการอ่านวันที่</li>
                  <li>• เพิ่มการรองรับวิธีการชำระเงิน</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}