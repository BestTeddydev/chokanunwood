'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Image as ImageIcon,
  FileText,
  Calendar,
  DollarSign,
  Eye,
  Trash2,
  Download,
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

interface ImageListProps {
  isAdmin?: boolean;
}

interface ImageData {
  id: string;
  imagePath: string;
  thumbnailPath: string;
  originalFileName: string;
  fileSize: number;
  parsedData: {
    receiptNumber?: string;
    date?: string;
    total: number;
    tax: number;
    subtotal: number;
    items: Array<{
      name: string;
      quantity: number;
      price: number;
      total: number;
    }>;
    confidence: number;
  };
  validationResult: {
    isValid: boolean;
    score: number;
    issues: string[];
  };
  status: 'processing' | 'completed' | 'failed' | 'manual_review';
  processingTime: number;
  createdAt: string;
}

interface StatisticsData {
  summary: {
    totalImages: number;
    totalProcessingTime: number;
    averageProcessingTime: number;
    validationStats: {
      excellent: number;
      good: number;
      fair: number;
      poor: number;
    };
    ocrStats: {
      highConfidence: number;
      mediumConfidence: number;
      lowConfidence: number;
      averageConfidence: number;
    };
  };
  monthlyStats: Array<{
    month: string;
    images: number;
    totalAmount: number;
    averageConfidence: number;
    averageProcessingTime: number;
  }>;
  recentImages: ImageData[];
}

export default function ImageList({ isAdmin = false }: ImageListProps) {
  const [images, setImages] = useState<ImageData[]>([]);
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
  const [showStatistics, setShowStatistics] = useState(false);

  useEffect(() => {
    fetchImages();
    fetchStatistics();
  }, []);

  const fetchImages = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch('/api/images', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setImages(data.data || []);
      } else {
        console.error('Error fetching images:', data.error);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch('/api/images/statistics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setStatistics(data);
      } else {
        console.error('Error fetching statistics:', data.error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบรูปภาพนี้?')) return;

    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch(`/api/images/${imageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('ลบรูปภาพสำเร็จ!');
        fetchImages();
        fetchStatistics();
      } else {
        const data = await response.json();
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการลบ');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string, score?: number) => {
    switch (status) {
      case 'processing':
        return <Badge variant="secondary">กำลังประมวลผล</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-500">สำเร็จ</Badge>;
      case 'failed':
        return <Badge variant="destructive">ล้มเหลว</Badge>;
      case 'manual_review':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-600">ต้องตรวจสอบ</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Overview */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">รูปภาพทั้งหมด</p>
                  <p className="text-2xl font-bold">{statistics.summary.totalImages}</p>
                </div>
                <ImageIcon className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">ความถูกต้องเฉลี่ย</p>
                  <p className="text-2xl font-bold">{statistics.summary.ocrStats.averageConfidence.toFixed(1)}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">เวลาประมวลผลเฉลี่ย</p>
                  <p className="text-2xl font-bold">{(statistics.summary.averageProcessingTime / 1000).toFixed(1)}s</p>
                </div>
                <Clock className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">อัตราความสำเร็จ</p>
                  <p className="text-2xl font-bold">
                    {statistics.summary.totalImages > 0
                      ? ((statistics.summary.validationStats.excellent + statistics.summary.validationStats.good) / statistics.summary.totalImages * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">รายการรูปภาพ</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowStatistics(!showStatistics)}
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showStatistics ? 'ซ่อนสถิติ' : 'แสดงสถิติ'}
          </Button>
          <Button variant="outline" onClick={fetchImages}>
            <RefreshCw className="w-4 h-4 mr-2" />
            รีเฟรช
          </Button>
        </div>
      </div>

      {/* Detailed Statistics */}
      {showStatistics && statistics && (
        <Card>
          <CardHeader>
            <CardTitle>สถิติการประมวลผล</CardTitle>
            <CardDescription>ข้อมูลสถิติการประมวลผลรูปภาพและ OCR</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">ความถูกต้องของข้อมูล</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">ยอดเยี่ยม (90%+)</span>
                    <Badge variant="default" className="bg-green-500">{statistics.summary.validationStats.excellent}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">ดี (70-89%)</span>
                    <Badge variant="default" className="bg-blue-500">{statistics.summary.validationStats.good}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">พอใช้ (50-69%)</span>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-600">{statistics.summary.validationStats.fair}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">ต่ำ (ต่ำกว่า 50%)</span>
                    <Badge variant="destructive">{statistics.summary.validationStats.poor}</Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">ความเชื่อมั่นของ OCR</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">สูง (80%+)</span>
                    <Badge variant="default" className="bg-green-500">{statistics.summary.ocrStats.highConfidence}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">ปานกลาง (60-79%)</span>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-600">{statistics.summary.ocrStats.mediumConfidence}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">ต่ำ (ต่ำกว่า 60%)</span>
                    <Badge variant="destructive">{statistics.summary.ocrStats.lowConfidence}</Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Image List */}
      {images.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">ยังไม่มีรูปภาพ</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {images.map((image) => (
            <Card key={image.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Thumbnail */}
                  <div className="flex-shrink-0">
                    <img
                      src={image.thumbnailPath}
                      alt={image.originalFileName}
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                  </div>

                  {/* Image Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold truncate">{image.originalFileName}</h3>
                        <p className="text-sm text-gray-600">
                          {formatFileSize(image.fileSize)} • {formatDate(image.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(image.status, image.validationResult?.score)}
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm" onClick={() => setSelectedImage(image)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => window.open(image.imagePath, '_blank')}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteImage(image.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Parsed Data */}
                    {image.parsedData && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span>{image.parsedData.receiptNumber || 'ไม่ระบุ'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span>{image.parsedData.date || 'ไม่ระบุ'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">{formatCurrency(image.parsedData.total)}</span>
                        </div>
                      </div>
                    )}

                    {/* Validation Info */}
                    {image.validationResult && (
                      <div className="mt-3 flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <span className="text-gray-600">ความถูกต้อง:</span>
                          <span className={`font-medium ${getConfidenceColor(image.validationResult.score)}`}>
                            {image.validationResult.score.toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-gray-600">OCR:</span>
                          <span className={`font-medium ${getConfidenceColor(image.parsedData?.confidence || 0)}`}>
                            {(image.parsedData?.confidence || 0).toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">{(image.processingTime / 1000).toFixed(1)}s</span>
                        </div>
                      </div>
                    )}

                    {/* Issues */}
                    {image.validationResult?.issues && image.validationResult.issues.length > 0 && (
                      <div className="mt-2">
                        <div className="flex items-center gap-1 text-sm text-yellow-600">
                          <AlertCircle className="w-4 h-4" />
                          <span>ปัญหา: {image.validationResult.issues.join(', ')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Image Detail Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>รายละเอียดรูปภาพ</CardTitle>
                <Button variant="outline" onClick={() => setSelectedImage(null)}>
                  ปิด
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Image */}
              <div className="text-center">
                <img
                  src={selectedImage.imagePath}
                  alt={selectedImage.originalFileName}
                  className="max-w-full max-h-96 object-contain mx-auto border rounded"
                />
              </div>

              {/* OCR Text */}
              {selectedImage.parsedData && (
                <div>
                  <h4 className="font-semibold mb-2">ข้อมูลที่อ่านได้</h4>
                  <div className="bg-gray-50 p-4 rounded-lg text-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p><strong>เลขที่ใบเสร็จ:</strong> {selectedImage.parsedData.receiptNumber || 'ไม่ระบุ'}</p>
                        <p><strong>วันที่:</strong> {selectedImage.parsedData.date || 'ไม่ระบุ'}</p>
                        <p><strong>ยอดรวม:</strong> {formatCurrency(selectedImage.parsedData.total)}</p>
                        <p><strong>ภาษี:</strong> {formatCurrency(selectedImage.parsedData.tax)}</p>
                        <p><strong>ยอดรวมก่อนภาษี:</strong> {formatCurrency(selectedImage.parsedData.subtotal)}</p>
                      </div>
                      <div>
                        <p><strong>ความเชื่อมั่น OCR:</strong> {(selectedImage.parsedData.confidence).toFixed(1)}%</p>
                        <p><strong>เวลาประมวลผล:</strong> {(selectedImage.processingTime / 1000).toFixed(1)} วินาที</p>
                        <p><strong>สถานะ:</strong> {getStatusBadge(selectedImage.status)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Items */}
              {selectedImage.parsedData?.items && selectedImage.parsedData.items.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">รายการสินค้า</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">ชื่อสินค้า</th>
                          <th className="text-right p-2">จำนวน</th>
                          <th className="text-right p-2">ราคา</th>
                          <th className="text-right p-2">รวม</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedImage.parsedData.items.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2">{item.name}</td>
                            <td className="text-right p-2">{item.quantity}</td>
                            <td className="text-right p-2">{formatCurrency(item.price)}</td>
                            <td className="text-right p-2 font-medium">{formatCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
