#!/bin/bash

# 🚀 สคริปต์สร้าง NextAuth Secret สำหรับ Vercel

echo "🔐 สร้าง NextAuth Secret Key..."
echo ""

# สร้าง random secret key
SECRET=$(openssl rand -base64 32)

echo "✅ NextAuth Secret Key ที่สร้างแล้ว:"
echo ""
echo "NEXTAUTH_SECRET=$SECRET"
echo ""
echo "📋 คัดลอกค่านี้ไปใส่ใน Vercel Environment Variables"
echo ""
echo "🔗 วิธีตั้งค่า:"
echo "1. ไปที่ Vercel Dashboard"
echo "2. เลือกโปรเจ็ค"
echo "3. ไปที่ Settings → Environment Variables"
echo "4. เพิ่มตัวแปร NEXTAUTH_SECRET"
echo "5. วางค่า: $SECRET"
echo ""
echo "⚠️  หมายเหตุ: เก็บค่านี้ไว้เป็นความลับ!"
