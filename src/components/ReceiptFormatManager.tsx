'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings, Plus, Edit, Trash2, Save, X } from 'lucide-react';

interface ReceiptFormatConfig {
  totalAmountPattern: string;
  taxPattern: string;
  subtotalPattern: string;
  itemPattern: string;
  datePattern: string;
  receiptNumberPattern: string;
  currencySymbol: string;
  decimalSeparator: string;
  thousandSeparator: string;
}

interface ReceiptFormat {
  id: string;
  name: string;
  config: ReceiptFormatConfig;
  isActive: boolean;
  createdAt: string;
}

export default function ReceiptFormatManager() {
  const [formats, setFormats] = useState<ReceiptFormat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFormat, setEditingFormat] = useState<ReceiptFormat | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    config: {
      totalAmountPattern: '',
      taxPattern: '',
      subtotalPattern: '',
      itemPattern: '',
      datePattern: '',
      receiptNumberPattern: '',
      currencySymbol: '฿',
      decimalSeparator: '.',
      thousandSeparator: ','
    }
  });

  useEffect(() => {
    fetchFormats();
  }, []);

  const fetchFormats = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch('/api/admin/receipt-formats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setFormats(data.formats || []);
      } else {
        console.error('Error fetching formats:', data.error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('auth-token');
      const endpoint = editingFormat ? '/api/admin/receipt-formats/update' : '/api/admin/receipt-formats';
      const method = editingFormat ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingFormat ? {
          formatId: editingFormat.id,
          ...formData
        } : formData)
      });

      const data = await response.json();

      if (response.ok) {
        alert(editingFormat ? 'อัพเดตฟอร์แมทสำเร็จ!' : 'สร้างฟอร์แมทสำเร็จ!');
        setShowForm(false);
        setEditingFormat(null);
        setFormData({
          name: '',
          config: {
            totalAmountPattern: '',
            taxPattern: '',
            subtotalPattern: '',
            itemPattern: '',
            datePattern: '',
            receiptNumberPattern: '',
            currencySymbol: '฿',
            decimalSeparator: '.',
            thousandSeparator: ','
          }
        });
        fetchFormats();
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (format: ReceiptFormat) => {
    setEditingFormat(format);
    setFormData({
      name: format.name,
      config: format.config
    });
    setShowForm(true);
  };

  const handleDelete = async (formatId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบฟอร์แมทนี้?')) return;

    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch(`/api/admin/receipt-formats/update?id=${formatId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        alert('ลบฟอร์แมทสำเร็จ!');
        fetchFormats();
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการลบ');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingFormat(null);
    setFormData({
      name: '',
      config: {
        totalAmountPattern: '',
        taxPattern: '',
        subtotalPattern: '',
        itemPattern: '',
        datePattern: '',
        receiptNumberPattern: '',
        currencySymbol: '฿',
        decimalSeparator: '.',
        thousandSeparator: ','
      }
    });
  };

  if (loading && formats.length === 0) {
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">จัดการฟอร์แมทใบเสร็จ</h2>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          เพิ่มฟอร์แมทใหม่
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              {editingFormat ? 'แก้ไขฟอร์แมท' : 'เพิ่มฟอร์แมทใหม่'}
            </CardTitle>
            <CardDescription>
              กำหนดรูปแบบการอ่านข้อมูลจากใบเสร็จ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">ชื่อฟอร์แมท</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="เช่น ใบเสร็จร้านค้าทั่วไป"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="totalAmountPattern">รูปแบบยอดรวม</Label>
                  <Input
                    id="totalAmountPattern"
                    value={formData.config.totalAmountPattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, totalAmountPattern: e.target.value }
                    }))}
                    placeholder="เช่น (?:total|รวม|ยอดรวม)[\s:]*(\d+(?:\.\d{2})?)"
                  />
                </div>

                <div>
                  <Label htmlFor="taxPattern">รูปแบบภาษี</Label>
                  <Input
                    id="taxPattern"
                    value={formData.config.taxPattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, taxPattern: e.target.value }
                    }))}
                    placeholder="เช่น (?:tax|vat|ภาษี)[\s:]*(\d+(?:\.\d{2})?)"
                  />
                </div>

                <div>
                  <Label htmlFor="subtotalPattern">รูปแบบยอดรวมก่อนภาษี</Label>
                  <Input
                    id="subtotalPattern"
                    value={formData.config.subtotalPattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, subtotalPattern: e.target.value }
                    }))}
                    placeholder="เช่น (?:subtotal|ยอดรวมก่อนภาษี)[\s:]*(\d+(?:\.\d{2})?)"
                  />
                </div>

                <div>
                  <Label htmlFor="itemPattern">รูปแบบรายการสินค้า</Label>
                  <Input
                    id="itemPattern"
                    value={formData.config.itemPattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, itemPattern: e.target.value }
                    }))}
                    placeholder="เช่น (.+?)\s+(\d+)\s+(\d+(?:\.\d{2})?)\s+(\d+(?:\.\d{2})?)"
                  />
                </div>

                <div>
                  <Label htmlFor="datePattern">รูปแบบวันที่</Label>
                  <Input
                    id="datePattern"
                    value={formData.config.datePattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, datePattern: e.target.value }
                    }))}
                    placeholder="เช่น (\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})"
                  />
                </div>

                <div>
                  <Label htmlFor="receiptNumberPattern">รูปแบบหมายเลขใบเสร็จ</Label>
                  <Input
                    id="receiptNumberPattern"
                    value={formData.config.receiptNumberPattern}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, receiptNumberPattern: e.target.value }
                    }))}
                    placeholder="เช่น (?:receipt|ใบเสร็จ|เลขที่)[\s:]*(\w+)"
                  />
                </div>

                <div>
                  <Label htmlFor="currencySymbol">สัญลักษณ์เงิน</Label>
                  <Input
                    id="currencySymbol"
                    value={formData.config.currencySymbol}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, currencySymbol: e.target.value }
                    }))}
                    placeholder="฿"
                  />
                </div>

                <div>
                  <Label htmlFor="decimalSeparator">ตัวคั่นทศนิยม</Label>
                  <Input
                    id="decimalSeparator"
                    value={formData.config.decimalSeparator}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, decimalSeparator: e.target.value }
                    }))}
                    placeholder="."
                  />
                </div>

                <div>
                  <Label htmlFor="thousandSeparator">ตัวคั่นหลักพัน</Label>
                  <Input
                    id="thousandSeparator"
                    value={formData.config.thousandSeparator}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      config: { ...prev.config, thousandSeparator: e.target.value }
                    }))}
                    placeholder=","
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  <X className="w-4 h-4 mr-2" />
                  ยกเลิก
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {formats.map((format) => (
          <Card key={format.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{format.name}</h3>
                    <Badge variant={format.isActive ? 'default' : 'secondary'}>
                      {format.isActive ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>ยอดรวม:</strong> {format.config.totalAmountPattern || 'ไม่ระบุ'}</p>
                    <p><strong>ภาษี:</strong> {format.config.taxPattern || 'ไม่ระบุ'}</p>
                    <p><strong>รายการ:</strong> {format.config.itemPattern || 'ไม่ระบุ'}</p>
                    <p><strong>วันที่:</strong> {format.config.datePattern || 'ไม่ระบุ'}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(format)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(format.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
