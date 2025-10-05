import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';

// สร้างโฟลเดอร์สำหรับเก็บรูปภาพ
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ตั้งค่า multer สำหรับอัพโหลดไฟล์
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('กรุณาอัพโหลดไฟล์รูปภาพเท่านั้น (JPEG, PNG, GIF, WebP)'));
    }
  }
});

// ฟังก์ชันปรับขนาดรูปภาพ
export const resizeImage = async (inputPath: string, outputPath: string, width: number = 1200, height?: number) => {
  try {
    await sharp(inputPath)
      .resize(width, height, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ quality: 85 })
      .toFile(outputPath);
    
    return true;
  } catch (error) {
    console.error('Error resizing image:', error);
    return false;
  }
};

// ฟังก์ชันสร้าง thumbnail
export const createThumbnail = async (inputPath: string, outputPath: string, size: number = 300) => {
  try {
    await sharp(inputPath)
      .resize(size, size, { 
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toFile(outputPath);
    
    return true;
  } catch (error) {
    console.error('Error creating thumbnail:', error);
    return false;
  }
};

// ฟังก์ชันลบไฟล์
export const deleteFile = (filePath: string) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

export default upload;
