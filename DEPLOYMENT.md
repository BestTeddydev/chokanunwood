# คู่มือการ Deploy ระบบขายไม้

## การ Deploy บน Vercel (แนะนำ)

### 1. เตรียมโปรเจค
```bash
# Build โปรเจค
npm run build

# ทดสอบการ build
npm run start
```

### 2. Deploy บน Vercel
```bash
# ติดตั้ง Vercel CLI
npm i -g vercel

# Login เข้า Vercel
vercel login

# Deploy โปรเจค
vercel

# Deploy production
vercel --prod
```

### 3. ตั้งค่า Environment Variables บน Vercel
ไปที่ Vercel Dashboard > Project Settings > Environment Variables และเพิ่ม:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chokanunwood
NEXTAUTH_SECRET=your-production-secret-key
NEXTAUTH_URL=https://your-domain.vercel.app
JWT_SECRET=your-production-jwt-secret
```

## การ Deploy บน DigitalOcean App Platform

### 1. เตรียมไฟล์ Dockerfile
```dockerfile
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

### 2. ตั้งค่า next.config.js
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    domains: ['localhost'],
  },
}

module.exports = nextConfig
```

## การ Deploy บน AWS EC2

### 1. เตรียมเซิร์ฟเวอร์
```bash
# อัพเดตระบบ
sudo apt update && sudo apt upgrade -y

# ติดตั้ง Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# ติดตั้ง PM2
sudo npm install -g pm2

# ติดตั้ง MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. Deploy โปรเจค
```bash
# Clone โปรเจค
git clone <your-repo-url>
cd chokanunwood

# ติดตั้ง dependencies
npm install

# Build โปรเจค
npm run build

# สร้างไฟล์ ecosystem.config.js
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'chokanunwood',
    script: 'npm',
    args: 'start',
    cwd: '/path/to/chokanunwood',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      MONGODB_URI: 'mongodb://localhost:27017/chokanunwood',
      NEXTAUTH_SECRET: 'your-production-secret',
      NEXTAUTH_URL: 'http://your-domain.com',
      JWT_SECRET: 'your-production-jwt-secret'
    }
  }]
}
EOF

# รันด้วย PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 3. ตั้งค่า Nginx (Reverse Proxy)
```bash
# ติดตั้ง Nginx
sudo apt install nginx -y

# สร้างไฟล์ config
sudo cat > /etc/nginx/sites-available/chokanunwood << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/chokanunwood /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## การ Deploy บน Docker

### 1. สร้างไฟล์ Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
# set hostname to localhost
ENV HOSTNAME "0.0.0.0"

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
CMD ["node", "server.js"]
```

### 2. สร้างไฟล์ docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/chokanunwood
      - NEXTAUTH_SECRET=your-production-secret
      - NEXTAUTH_URL=http://localhost:3000
      - JWT_SECRET=your-production-jwt-secret
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    restart: unless-stopped

volumes:
  mongo_data:
```

### 3. Deploy ด้วย Docker
```bash
# Build และรัน
docker-compose up -d

# ดู logs
docker-compose logs -f

# หยุดการทำงาน
docker-compose down
```

## การตั้งค่า SSL/HTTPS

### ใช้ Let's Encrypt (Certbot)
```bash
# ติดตั้ง Certbot
sudo apt install certbot python3-certbot-nginx -y

# สร้าง SSL certificate
sudo certbot --nginx -d your-domain.com

# ทดสอบการต่ออายุอัตโนมัติ
sudo certbot renew --dry-run
```

## การ Backup ข้อมูล

### Backup MongoDB
```bash
# สร้าง backup
mongodump --uri="mongodb://localhost:27017/chokanunwood" --out=/backup/$(date +%Y%m%d)

# Restore backup
mongorestore --uri="mongodb://localhost:27017/chokanunwood" /backup/20231201/chokanunwood
```

### Automated Backup Script
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup"
DB_NAME="chokanunwood"

# สร้าง backup
mongodump --db $DB_NAME --out $BACKUP_DIR/$DATE

# ลบ backup เก่า (เก็บไว้ 7 วัน)
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;

echo "Backup completed: $BACKUP_DIR/$DATE"
```

## การ Monitor และ Logging

### ใช้ PM2 Monitoring
```bash
# ติดตั้ง PM2 monitoring
pm2 install pm2-logrotate
pm2 install pm2-server-monit

# ดู logs
pm2 logs chokanunwood

# ดู monitoring
pm2 monit
```

### ใช้ Nginx Logs
```bash
# ดู access logs
sudo tail -f /var/log/nginx/access.log

# ดู error logs
sudo tail -f /var/log/nginx/error.log
```

## การ Troubleshooting

### ปัญหาที่พบบ่อย

1. **Port 3000 ถูกใช้งานแล้ว**
```bash
# หา process ที่ใช้ port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

2. **MongoDB ไม่เริ่มทำงาน**
```bash
# ตรวจสอบสถานะ
sudo systemctl status mongod

# เริ่มใหม่
sudo systemctl restart mongod
```

3. **Memory หมด**
```bash
# ดู memory usage
free -h

# ดู process ที่ใช้ memory มาก
ps aux --sort=-%mem | head
```

## การอัพเดตระบบ

```bash
# Pull code ใหม่
git pull origin main

# ติดตั้ง dependencies ใหม่
npm install

# Build ใหม่
npm run build

# Restart application
pm2 restart chokanunwood
```
