const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('./src/models/User.ts');
const Seller = require('./src/models/Seller.ts');
const ReceiptFormat = require('./src/models/ReceiptFormat.ts');

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chokanunwood';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Seller.deleteMany({});
    await ReceiptFormat.deleteMany({});

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const adminUser = new User({
      email: 'admin@chokanunwood.com',
      password: adminPassword,
      name: 'แอดมินระบบ',
      role: 'admin',
      phone: '081-234-5678',
      address: '123 ถนนตัวอย่าง กรุงเทพฯ 10100'
    });
    await adminUser.save();
    console.log('Created admin user');

    // Create sample seller users
    const sellerPassword = await bcrypt.hash('seller123', 12);
    const seller1 = new User({
      email: 'seller1@example.com',
      password: sellerPassword,
      name: 'สมชาย ไม้สวย',
      role: 'seller',
      phone: '082-345-6789',
      address: '456 ถนนไม้สวย เชียงใหม่ 50000'
    });
    await seller1.save();

    const seller2 = new User({
      email: 'seller2@example.com',
      password: sellerPassword,
      name: 'สมหญิง ไม้ดี',
      role: 'seller',
      phone: '083-456-7890',
      address: '789 ถนนไม้ดี ขอนแก่น 40000'
    });
    await seller2.save();
    console.log('Created seller users');

    // Create seller profiles
    const sellerProfile1 = new Seller({
      userId: seller1._id,
      businessName: 'ร้านไม้สวย',
      businessLicense: '1234567890123',
      taxId: '0123456789012',
      vehicles: [
        {
          licensePlate: 'กข-1234 กรุงเทพฯ',
          vehicleType: 'รถบรรทุก',
          brand: 'Isuzu',
          model: 'NPR',
          year: 2020,
          capacity: '2 ตัน'
        },
        {
          licensePlate: 'กข-5678 กรุงเทพฯ',
          vehicleType: 'รถกระบะ',
          brand: 'Toyota',
          model: 'Hilux',
          year: 2021,
          capacity: '1 ตัน'
        }
      ],
      isActive: true
    });
    await sellerProfile1.save();

    const sellerProfile2 = new Seller({
      userId: seller2._id,
      businessName: 'ร้านไม้ดี',
      businessLicense: '9876543210987',
      taxId: '2109876543210',
      vehicles: [
        {
          licensePlate: 'กข-9999 กรุงเทพฯ',
          vehicleType: 'รถบรรทุก',
          brand: 'Hino',
          model: '300',
          year: 2019,
          capacity: '3 ตัน'
        }
      ],
      isActive: true
    });
    await sellerProfile2.save();
    console.log('Created seller profiles');

    // Create default receipt formats
    const defaultFormat = new ReceiptFormat({
      name: 'ฟอร์แมทใบเสร็จทั่วไป',
      config: {
        totalAmountPattern: '(?:total|รวม|ยอดรวม)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        taxPattern: '(?:tax|vat|ภาษี)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        subtotalPattern: '(?:subtotal|ยอดรวมก่อนภาษี)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        itemPattern: '(.+?)\\s+(\\d+)\\s+([\\d,]+(?:\\.\\d{2})?)\\s+([\\d,]+(?:\\.\\d{2})?)',
        datePattern: '(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{4})',
        receiptNumberPattern: '(?:receipt|ใบเสร็จ|เลขที่)[\\s:]*([\\w\\-]+)',
        currencySymbol: '฿',
        decimalSeparator: '.',
        thousandSeparator: ','
      },
      isActive: true
    });
    await defaultFormat.save();

    const thaiFormat = new ReceiptFormat({
      name: 'ฟอร์แมทใบเสร็จภาษาไทย',
      config: {
        totalAmountPattern: '(?:รวมทั้งสิ้น|ยอดรวม|รวม)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        taxPattern: '(?:ภาษีมูลค่าเพิ่ม|ภาษี)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        subtotalPattern: '(?:รวมก่อนภาษี|ยอดรวมก่อนภาษี)[\\s:]*([\\d,]+(?:\\.\\d{2})?)',
        itemPattern: '(.+?)\\s+(\\d+)\\s+([\\d,]+(?:\\.\\d{2})?)\\s+([\\d,]+(?:\\.\\d{2})?)',
        datePattern: '(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{4})',
        receiptNumberPattern: '(?:เลขที่|ใบเสร็จ)[\\s:]*([\\w\\-]+)',
        currencySymbol: '฿',
        decimalSeparator: '.',
        thousandSeparator: ','
      },
      isActive: true
    });
    await thaiFormat.save();
    console.log('Created receipt formats');

    console.log('Database seeded successfully!');
    console.log('\n=== Login Credentials ===');
    console.log('Admin:');
    console.log('Email: admin@chokanunwood.com');
    console.log('Password: admin123');
    console.log('\nSeller 1:');
    console.log('Email: seller1@example.com');
    console.log('Password: seller123');
    console.log('\nSeller 2:');
    console.log('Email: seller2@example.com');
    console.log('Password: seller123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seedDatabase();
