# 🚀 Quick Start Guide - Credora Backend

## ⚡ Fastest Way to Get Started (5 minutes)

### Step 1: Install Dependencies ✅ (Already done!)

```bash
cd backend
npm install
```

### Step 2: Choose Database Option

#### **Option A: Free Cloud Database (RECOMMENDED)** 🌥️

**Using Supabase (Easiest - 500MB free)**

1. Go to https://supabase.com and create free account
2. Click "New Project"
3. Fill in details:
   - Project name: `credora`
   - Database password: (create strong password)
   - Region: Choose closest to you
4. Wait 2 minutes for project to initialize
5. Go to Project Settings > Database
6. Copy "Connection string" (URI format)
7. Update `.env` file:

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
```

#### **Option B: Local PostgreSQL** 💻

```bash
# Install PostgreSQL (Windows)
# Download from: https://www.postgresql.org/download/windows/

# Create database
createdb credora

# Update .env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/credora"
```

### Step 3: Set Up Database Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (creates tables)
npm run db:push
```

✅ **Expected output:**
```
The following models were created:
  ✔ User
  ✔ Institute
  ✔ Student
  ✔ Certificate
  ✔ OTP
  ✔ SecurityLog
```

### Step 4: Configure Environment (Optional Services)

**.env file** - Update these if you want email/file upload:

```env
# REQUIRED
DATABASE_URL="your-database-url-here"
JWT_SECRET="credora-super-secret-2024"

# OPTIONAL (for now, backend works without these)
# Add Cloudinary later for image uploads
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Add Email service later for OTP emails
EMAIL_HOST="smtp.gmail.com"
EMAIL_USER=""
EMAIL_PASSWORD=""
```

### Step 5: Start Backend Server! 🎉

```bash
npm run dev
```

✅ **Expected output:**
```
🚀 Credora Backend API
📡 Server running on port 5000
🌍 Environment: development
✅ API endpoints:
   - POST   /api/auth/institute/signup
   - POST   /api/auth/login
   ...
📝 Ready to accept requests!
```

### Step 6: Test the API

**Test with browser:**
```
http://localhost:5000/health
```

✅ **Expected response:**
```json
{
  "status": "ok",
  "message": "Credora API is running"
}
```

**Test with Postman/Thunder Client:**

```http
POST http://localhost:5000/api/auth/institute/signup
Content-Type: application/json

{
  "name": "Test University",
  "email": "test@university.edu",
  "password": "TestPass123",
  "phone": "+1234567890",
  "address": "123 Test St",
  "type": "UNIVERSITY",
  "registrationNumber": "TEST-2024",
  "authorizedPersonName": "John Doe"
}
```

---

## 🎯 What's Working Now

✅ **Backend server running**  
✅ **Database connected**  
✅ **All API endpoints ready**  
✅ **Authentication with JWT**  
✅ **Password hashing with bcrypt**  
✅ **Rate limiting enabled**  
✅ **Security headers active**

## 🔄 Next Steps

1. ✅ **Backend running** ← YOU ARE HERE
2. ⏭️ **Update frontend to use API** (Task #backend008)
3. ⏭️ **Deploy to cloud** (Task #backend009)
4. ⏭️ **Test everything** (Task #backend010)

---

## 🆘 Troubleshooting

### "Cannot connect to database"
- Check DATABASE_URL is correct in `.env`
- Verify Supabase project is active
- Test connection: `npm run db:push`

### "Port 5000 already in use"
- Change PORT in `.env`: `PORT=5001`
- Or kill process on port 5000

### "Prisma client not generated"
- Run: `npm run db:generate`

---

## 📚 Useful Commands

```bash
# Development
npm run dev          # Start dev server with auto-reload

# Database
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration (for production)
npm run db:studio    # Open database GUI

# Production
npm run build        # Build TypeScript
npm start            # Start production server
```

---

## ✅ Backend Status

**Current Status**: 🟢 READY  
**Database**: 🟢 CONNECTED  
**API**: 🟢 RUNNING  
**Security**: 🟢 ENABLED  

**Ready for**: Frontend integration + Deployment
