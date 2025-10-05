'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

interface Vehicle {
  licensePlate: string;
  vehicleType: string;
  brand: string;
  model: string;
  year: number;
  capacity: string;
}

export default function SellerRegistrationForm() {
  const [formData, setFormData] = useState({
    businessName: '',
    businessLicense: '',
    taxId: '',
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      licensePlate: '',
      vehicleType: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      capacity: ''
    }
  ]);

  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVehicleChange = (index: number, field: keyof Vehicle, value: string | number) => {
    setVehicles(prev => prev.map((vehicle, i) => 
      i === index ? { ...vehicle, [field]: value } : vehicle
    ));
  };

  const addVehicle = () => {
    setVehicles(prev => [...prev, {
      licensePlate: '',
      vehicleType: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      capacity: ''
    }]);
  };

  const removeVehicle = (index: number) => {
    if (vehicles.length > 1) {
      setVehicles(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('auth-token');
      const response = await fetch('/api/sellers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          vehicles: vehicles.filter(v => v.licensePlate && v.vehicleType)
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('ลงทะเบียนผู้ขายสำเร็จ!');
        // Redirect หรือ refresh ข้อมูล
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('เกิดข้อผิดพลาดในการส่งข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle>ลงทะเบียนผู้ขายไม้</CardTitle>
            <CardDescription>
              กรอกข้อมูลธุรกิจและข้อมูลรถของคุณ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ข้อมูลธุรกิจ */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">ข้อมูลธุรกิจ</h3>
                
                <div>
                  <Label htmlFor="businessName">ชื่อธุรกิจ *</Label>
                  <Input
                    id="businessName"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleInputChange}
                    required
                    placeholder="ชื่อธุรกิจของคุณ"
                  />
                </div>

                <div>
                  <Label htmlFor="businessLicense">เลขทะเบียนพาณิชย์</Label>
                  <Input
                    id="businessLicense"
                    name="businessLicense"
                    value={formData.businessLicense}
                    onChange={handleInputChange}
                    placeholder="เลขทะเบียนพาณิชย์ (ถ้ามี)"
                  />
                </div>

                <div>
                  <Label htmlFor="taxId">เลขประจำตัวผู้เสียภาษี</Label>
                  <Input
                    id="taxId"
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleInputChange}
                    placeholder="เลขประจำตัวผู้เสียภาษี (ถ้ามี)"
                  />
                </div>
              </div>

              {/* ข้อมูลรถ */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">ข้อมูลรถ</h3>
                  <Button type="button" onClick={addVehicle} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มรถ
                  </Button>
                </div>

                {vehicles.map((vehicle, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">รถคันที่ {index + 1}</h4>
                      {vehicles.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => removeVehicle(index)}
                          variant="destructive"
                          size="sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`licensePlate-${index}`}>ทะเบียนรถ *</Label>
                        <Input
                          id={`licensePlate-${index}`}
                          value={vehicle.licensePlate}
                          onChange={(e) => handleVehicleChange(index, 'licensePlate', e.target.value)}
                          required
                          placeholder="เช่น กข-1234 กรุงเทพฯ"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`vehicleType-${index}`}>ประเภทรถ *</Label>
                        <Input
                          id={`vehicleType-${index}`}
                          value={vehicle.vehicleType}
                          onChange={(e) => handleVehicleChange(index, 'vehicleType', e.target.value)}
                          required
                          placeholder="เช่น รถบรรทุก, รถกระบะ"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`brand-${index}`}>ยี่ห้อ</Label>
                        <Input
                          id={`brand-${index}`}
                          value={vehicle.brand}
                          onChange={(e) => handleVehicleChange(index, 'brand', e.target.value)}
                          placeholder="เช่น Toyota, Isuzu"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`model-${index}`}>รุ่น</Label>
                        <Input
                          id={`model-${index}`}
                          value={vehicle.model}
                          onChange={(e) => handleVehicleChange(index, 'model', e.target.value)}
                          placeholder="เช่น Hilux, D-Max"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`year-${index}`}>ปีที่ผลิต</Label>
                        <Input
                          id={`year-${index}`}
                          type="number"
                          value={vehicle.year}
                          onChange={(e) => handleVehicleChange(index, 'year', parseInt(e.target.value))}
                          min="1990"
                          max={new Date().getFullYear()}
                        />
                      </div>

                      <div>
                        <Label htmlFor={`capacity-${index}`}>ความจุ</Label>
                        <Input
                          id={`capacity-${index}`}
                          value={vehicle.capacity}
                          onChange={(e) => handleVehicleChange(index, 'capacity', e.target.value)}
                          placeholder="เช่น 1 ตัน, 2 ตัน"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'กำลังบันทึก...' : 'ลงทะเบียนผู้ขาย'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
