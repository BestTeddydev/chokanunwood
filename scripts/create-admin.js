const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define User schema inline
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['seller', 'admin'], required: true },
  phone: { type: String },
  address: { type: String },
}, {
  timestamps: true
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chokanunwood';

async function createFirstAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // ตรวจสอบว่ามีแอดมินอยู่แล้วหรือไม่
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('แอดมินมีอยู่แล้วในระบบ');
      console.log('Email:', existingAdmin.email);
      console.log('Name:', existingAdmin.name);
      return;
    }

    // สร้างแอดมินคนแรก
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
    console.log('✅ สร้างแอดมินคนแรกสำเร็จ!');
    console.log('\n=== ข้อมูลเข้าสู่ระบบแอดมิน ===');
    console.log('Email: admin@chokanunwood.com');
    console.log('Password: admin123');
    console.log('\nคุณสามารถเข้าสู่ระบบได้ที่: http://localhost:3000/auth');
    console.log('หรือไปที่หน้าแอดมิน: http://localhost:3000/admin');

  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createFirstAdmin();
