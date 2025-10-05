# 🚀 Environment Variables สำหรับ Vercel Deployment

# Database Configuration

# MongoDB Atlas connection string

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chokanunwood?retryWrites=true&w=majority

# Google Cloud Document AI Configuration

# Service Account JSON (single line, no newlines)

GOOGLE_APPLICATION_CREDENTIALS={"type":"service_account","project_id":"your-project-id","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...","client_id":"...","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"..."}

# NextAuth Configuration

# Random secret key (minimum 32 characters)

NEXTAUTH_SECRET=your-super-secret-key-at-least-32-characters-long

# Application URL

NEXTAUTH_URL=https://your-app.vercel.app

# Development URLs (for local development)

# NEXTAUTH_URL=http://localhost:3000

# MONGODB_URI=mongodb://localhost:27017/chokanunwood
