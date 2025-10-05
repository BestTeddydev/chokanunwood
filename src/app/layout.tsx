import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ระบบขายไม้ - Wood Sales Management System",
  description: "ระบบจัดการการขายไม้ที่ครบครัน พร้อมระบบ OCR สำหรับอ่านใบเสร็จและการสรุปรายรับ-รายจ่ายอัตโนมัติ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
