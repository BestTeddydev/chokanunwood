'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface OCRComparisonResult {
  visionAPI: {
    success: boolean;
    ocrResult?: any;
    parsedData?: any;
    error?: string;
    processingTime: number;
  };
  documentAI: {
    success: boolean;
    ocrResult?: any;
    parsedData?: any;
    error?: string;
    processingTime: number;
  };
  comparison: {
    textSimilarity: number;
    confidenceDifference: number;
    dataAccuracy: number;
    recommendation: string;
  };
  imagePath: string;
}

export default function OCRComparisonPage() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<OCRComparisonResult | null>(null);
  const [error, setError] = useState('');

  const processComparison = async () => {
    if (!selectedImage) {
      setError('กรุณาเลือกรูปภาพ');
      return;
    }

    setIsProcessing(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);

      const response = await fetch('/api/ocr/compare', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data.result);
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error('Error processing comparison:', error);
      setError('เกิดข้อผิดพลาดในการประมวลผล');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (ms: number) => {
    return `${ms}ms`;
  };

  const formatConfidence = (confidence: number) => {
    return `${confidence.toFixed(1)}%`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'bg-green-100 text-green-800';
    if (confidence >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getSimilarityColor = (similarity: number) => {
    if (similarity >= 0.8) return 'bg-green-100 text-green-800';
    if (similarity >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6">เปรียบเทียบ OCR: Vision API vs Document AI</h1>

      {/* อัปโหลดรูปภาพ */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">อัปโหลดรูปภาพ</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
              className="w-full p-2 border rounded"
            />
          </div>
          <Button
            onClick={processComparison}
            disabled={!selectedImage || isProcessing}
          >
            {isProcessing ? 'กำลังประมวลผล...' : 'เปรียบเทียบ OCR'}
          </Button>
        </div>
        {error && (
          <p className="text-red-500 text-sm mt-2">{error}</p>
        )}
      </Card>

      {/* ผลลัพธ์การเปรียบเทียบ */}
      {result && (
        <div className="space-y-6">
          {/* สรุปผลการเปรียบเทียบ */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">สรุปผลการเปรียบเทียบ</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">ความคล้ายคลึงของข้อความ</p>
                <Badge className={`mt-1 ${getSimilarityColor(result.comparison.textSimilarity)}`}>
                  {(result.comparison.textSimilarity * 100).toFixed(1)}%
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">ความต่างของความเชื่อมั่น</p>
                <Badge className="mt-1 bg-blue-100 text-blue-800">
                  {result.comparison.confidenceDifference.toFixed(1)}%
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">ความถูกต้องของข้อมูล</p>
                <Badge className={`mt-1 ${getSimilarityColor(result.comparison.dataAccuracy)}`}>
                  {(result.comparison.dataAccuracy * 100).toFixed(1)}%
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">คำแนะนำ</p>
                <p className="text-sm mt-1 text-gray-800">{result.comparison.recommendation}</p>
              </div>
            </div>
          </Card>

          {/* รูปภาพที่อัปโหลด */}
          {result.imagePath && (
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">รูปภาพที่อัปโหลด</h2>
              <img
                src={result.imagePath}
                alt="Uploaded image"
                className="max-w-md mx-auto rounded border"
              />
            </Card>
          )}

          {/* ผลลัพธ์รายละเอียด */}
          <Tabs defaultValue="vision" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="vision">Vision API</TabsTrigger>
              <TabsTrigger value="document">Document AI</TabsTrigger>
            </TabsList>

            <TabsContent value="vision" className="space-y-4">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Vision API Results</h3>
                  <div className="flex gap-2">
                    <Badge className={getConfidenceColor(result.visionAPI.ocrResult?.confidence || 0)}>
                      {formatConfidence(result.visionAPI.ocrResult?.confidence || 0)}
                    </Badge>
                    <Badge variant="outline">
                      {formatTime(result.visionAPI.processingTime)}
                    </Badge>
                  </div>
                </div>

                {result.visionAPI.success ? (
                  <div className="space-y-4">
                    {/* ข้อความที่อ่านได้ */}
                    <div>
                      <h4 className="font-semibold mb-2">ข้อความที่อ่านได้:</h4>
                      <div className="bg-gray-50 p-3 rounded text-sm max-h-40 overflow-y-auto">
                        <pre className="whitespace-pre-wrap">{result.visionAPI.ocrResult.text}</pre>
                      </div>
                    </div>

                    {/* ข้อมูลที่แยกได้ */}
                    <div>
                      <h4 className="font-semibold mb-2">ข้อมูลที่แยกได้:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                        {result.visionAPI.parsedData.receiptNumber && (
                          <div><strong>เลขที่:</strong> {result.visionAPI.parsedData.receiptNumber}</div>
                        )}
                        {result.visionAPI.parsedData.dateTimeIn && (
                          <div><strong>เวลารถเข้า:</strong> {result.visionAPI.parsedData.dateTimeIn}</div>
                        )}
                        {result.visionAPI.parsedData.dateTimeOut && (
                          <div><strong>เวลารถออก:</strong> {result.visionAPI.parsedData.dateTimeOut}</div>
                        )}
                        {result.visionAPI.parsedData.licensePlate && (
                          <div><strong>ทะเบียนรถ:</strong> {result.visionAPI.parsedData.licensePlate}</div>
                        )}
                        {result.visionAPI.parsedData.weightIn && (
                          <div><strong>น้ำหนักเข้า:</strong> {result.visionAPI.parsedData.weightIn} กก.</div>
                        )}
                        {result.visionAPI.parsedData.weightOut && (
                          <div><strong>น้ำหนักออก:</strong> {result.visionAPI.parsedData.weightOut} กก.</div>
                        )}
                        {result.visionAPI.parsedData.netWeight && (
                          <div><strong>น้ำหนักสุทธิ:</strong> {result.visionAPI.parsedData.netWeight} กก.</div>
                        )}
                        {result.visionAPI.parsedData.price && (
                          <div><strong>ราคา:</strong> {result.visionAPI.parsedData.price} บาท/กก.</div>
                        )}
                        {result.visionAPI.parsedData.amount && (
                          <div><strong>เป็นเงิน:</strong> {result.visionAPI.parsedData.amount} บาท</div>
                        )}
                        {result.visionAPI.parsedData.balance && (
                          <div><strong>คงเหลือ:</strong> {result.visionAPI.parsedData.balance} บาท</div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-red-500">
                    <p>เกิดข้อผิดพลาด: {result.visionAPI.error}</p>
                  </div>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="document" className="space-y-4">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Document AI Results</h3>
                  <div className="flex gap-2">
                    <Badge className={getConfidenceColor(result.documentAI.ocrResult?.confidence || 0)}>
                      {formatConfidence(result.documentAI.ocrResult?.confidence || 0)}
                    </Badge>
                    <Badge variant="outline">
                      {formatTime(result.documentAI.processingTime)}
                    </Badge>
                  </div>
                </div>

                {result.documentAI.success ? (
                  <div className="space-y-4">
                    {/* ข้อความที่อ่านได้ */}
                    <div>
                      <h4 className="font-semibold mb-2">ข้อความที่อ่านได้:</h4>
                      <div className="bg-gray-50 p-3 rounded text-sm max-h-40 overflow-y-auto">
                        <pre className="whitespace-pre-wrap">{result.documentAI.ocrResult.text}</pre>
                      </div>
                    </div>

                    {/* Entities ที่พบ */}
                    {result.documentAI.ocrResult.entities && result.documentAI.ocrResult.entities.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Entities ที่พบ:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                          {result.documentAI.ocrResult.entities.map((entity: any, index: number) => (
                            <div key={index} className="bg-blue-50 p-2 rounded">
                              <div><strong>{entity.type}:</strong> {entity.value}</div>
                              <div className="text-xs text-gray-600">
                                ความเชื่อมั่น: {(entity.confidence * 100).toFixed(1)}%
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ข้อมูลที่แยกได้ */}
                    <div>
                      <h4 className="font-semibold mb-2">ข้อมูลที่แยกได้:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                        {result.documentAI.parsedData.receiptNumber && (
                          <div><strong>เลขที่:</strong> {result.documentAI.parsedData.receiptNumber}</div>
                        )}
                        {result.documentAI.parsedData.dateTimeIn && (
                          <div><strong>เวลารถเข้า:</strong> {result.documentAI.parsedData.dateTimeIn}</div>
                        )}
                        {result.documentAI.parsedData.dateTimeOut && (
                          <div><strong>เวลารถออก:</strong> {result.documentAI.parsedData.dateTimeOut}</div>
                        )}
                        {result.documentAI.parsedData.licensePlate && (
                          <div><strong>ทะเบียนรถ:</strong> {result.documentAI.parsedData.licensePlate}</div>
                        )}
                        {result.documentAI.parsedData.weightIn && (
                          <div><strong>น้ำหนักเข้า:</strong> {result.documentAI.parsedData.weightIn} กก.</div>
                        )}
                        {result.documentAI.parsedData.weightOut && (
                          <div><strong>น้ำหนักออก:</strong> {result.documentAI.parsedData.weightOut} กก.</div>
                        )}
                        {result.documentAI.parsedData.netWeight && (
                          <div><strong>น้ำหนักสุทธิ:</strong> {result.documentAI.parsedData.netWeight} กก.</div>
                        )}
                        {result.documentAI.parsedData.price && (
                          <div><strong>ราคา:</strong> {result.documentAI.parsedData.price} บาท/กก.</div>
                        )}
                        {result.documentAI.parsedData.amount && (
                          <div><strong>เป็นเงิน:</strong> {result.documentAI.parsedData.amount} บาท</div>
                        )}
                        {result.documentAI.parsedData.balance && (
                          <div><strong>คงเหลือ:</strong> {result.documentAI.parsedData.balance} บาท</div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-red-500">
                    <p>เกิดข้อผิดพลาด: {result.documentAI.error}</p>
                  </div>
                )}
              </Card>
            </TabsContent>
          </Tabs>

          {/* ตารางเปรียบเทียบ */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">ตารางเปรียบเทียบ</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-left">รายการ</th>
                    <th className="border border-gray-300 p-2 text-center">Vision API</th>
                    <th className="border border-gray-300 p-2 text-center">Document AI</th>
                    <th className="border border-gray-300 p-2 text-center">ผลลัพธ์</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2 font-semibold">ความเชื่อมั่น</td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.visionAPI.success ? formatConfidence(result.visionAPI.ocrResult.confidence) : 'N/A'}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.documentAI.success ? formatConfidence(result.documentAI.ocrResult.confidence) : 'N/A'}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.visionAPI.success && result.documentAI.success ? (
                        result.visionAPI.ocrResult.confidence > result.documentAI.ocrResult.confidence ?
                          'Vision API ดีกว่า' : 'Document AI ดีกว่า'
                      ) : 'N/A'}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-semibold">เวลาประมวลผล</td>
                    <td className="border border-gray-300 p-2 text-center">
                      {formatTime(result.visionAPI.processingTime)}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {formatTime(result.documentAI.processingTime)}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.visionAPI.processingTime < result.documentAI.processingTime ?
                        'Vision API เร็วกว่า' : 'Document AI เร็วกว่า'}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-semibold">Entities</td>
                    <td className="border border-gray-300 p-2 text-center">ไม่รองรับ</td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.documentAI.success ? result.documentAI.ocrResult.entities.length : 'N/A'}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">Document AI ดีกว่า</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-semibold">ความถูกต้องของข้อมูล</td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.visionAPI.success ? '✓' : '✗'}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {result.documentAI.success ? '✓' : '✗'}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {(result.comparison.dataAccuracy * 100).toFixed(1)}% ตรงกัน
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
