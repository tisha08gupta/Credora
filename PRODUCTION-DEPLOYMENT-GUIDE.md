# 🚀 Credora - Full Production Deployment Guide

## 📍 Current Status

✅ **Frontend**: React + TypeScript + Tailwind (Complete)  
✅ **Backend**: Node.js + Express + PostgreSQL (Complete)  
⏭️ **Deployment**: Ready to deploy!

---

## 🎯 Deployment Architecture

```
┌─────────────────────────────────────────────┐
│           USER'S BROWSER                    │
└──────────────┬──────────────────────────────┘
               │ HTTPS
               ↓
┌─────────────────────────────────────────────┐
│     FRONTEND (Vercel - FREE)                │
│  • React App                                │
│  • Static hosting                           │
│  • Auto HTTPS                               │
│  • CDN global                               │
└──────────────┬──────────────────────────────┘
               │ API Calls
               ↓
┌─────────────────────────────────────────────┐
│     BACKEND (Railway - $5/month)            │
│  • Node.js API                              │
│  • Express server                           │
│  • JWT auth                                 │
└──────────────┬──────────────────────────────┘
               │
        ┌──────┴──────┐
        ↓             ↓
┌─────────────┐ ┌─────────────┐
│ PostgreSQL  │ │  Cloudinary │
│ (Supabase)  │ │  (Images)   │
│  FREE       │ │  FREE       │
└─────────────┘ └─────────────┘
```

**Total Monthly Cost**: ~$5 (Railway for backend)

---

## 🌐 Step-by-Step Deployment

### **Part 1: Database (Supabase - FREE)** 

#### 1.1 Create Supabase Account

1. Go to https://supabase.com
2. Sign up with GitHub (easiest)
3. Click "New Project"
4. Fill in:
   - **Name**: `credora-production`
   - **Database Password**: Create strong password (save it!)
   - **Region**: Choose closest to your users
5. Click "Create new project" (wait 2 minutes)

#### 1.2 Get Database URL

1. Go to Project Settings (⚙️ icon)
2. Click "Database" in sidebar
3. Scroll to "Connection string"
4. Select "URI" format
5. Copy the string (looks like):
   ```
   postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:5432/postgres
   ```
6. **Save this URL** - you'll need it!

---

### **Part 2: Backend Deployment (Railway - $5/month)**

#### 2.1 Create Railway Account

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Connect your GitHub account
6. Select your repository

#### 2.2 Configure Backend

1. Railway will auto-detect Node.js
2. Click "Variables" tab
3. Add environment variables:

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=<your-supabase-url-here>
JWT_SECRET=credora-production-secret-change-this-to-random-string
JWT_EXPIRES_IN=24h
FRONTEND_URL=https://your-frontend-url.vercel.app
CLOUDINARY_CLOUD_NAME=<optional-for-now>
CLOUDINARY_API_KEY=<optional-for-now>
CLOUDINARY_API_SECRET=<optional-for-now>
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=<optional-for-now>
EMAIL_PASSWORD=<optional-for-now>
```

4. Click "Settings" tab
5. Set:
   - **Root Directory**: `/backend`
   - **Build Command**: `npm install && npm run build && npx prisma generate && npx prisma db push`
   - **Start Command**: `npm start`

6. Click "Deploy"
7. Wait for deployment (2-3 minutes)
8. Copy your Railway URL (looks like: `https://credora-backend-production.up.railway.app`)

---

### **Part 3: Frontend Deployment (Vercel - FREE)**

#### 3.1 Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (not backend)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

#### 3.2 Add Environment Variables

Click "Environment Variables" and add:

```env
VITE_API_URL=https://your-railway-backend-url.up.railway.app
```

#### 3.3 Deploy

1. Click "Deploy"
2. Wait 2 minutes
3. You'll get URL like: `https://credora.vercel.app`

---

### **Part 4: Connect Frontend to Backend**

Now we need to update your frontend code to use the API instead of IndexedDB.

#### 4.1 Create API Service File

Create `src/services/api.ts`:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Helper function for API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }
  
  return data;
}

// Auth APIs
export const authAPI = {
  login: (email: string, password: string) =>
    apiCall('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
    
  signup: (data: any) =>
    apiCall('/api/auth/institute/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  getCurrentUser: () => apiCall('/api/auth/me'),
};

// Certificate APIs
export const certificateAPI = {
  create: (data: any) =>
    apiCall('/api/certificates', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  getAll: () => apiCall('/api/certificates'),
  
  verify: (certificateNumber: string) =>
    apiCall(`/api/certificates/verify/${certificateNumber}`),
};

// Student APIs
export const studentAPI = {
  create: (data: any) =>
    apiCall('/api/students', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  getAll: () => apiCall('/api/students'),
};
```

This task will be completed in **backend008**.

---

### **Part 5: Optional Services**

#### Cloudinary (Free - 25GB storage)

1. Go to https://cloudinary.com
2. Sign up for free
3. Get credentials from Dashboard
4. Add to Railway environment variables

#### Email Service (Brevo - Free 300 emails/day)

1. Go to https://brevo.com
2. Sign up for free
3. Create SMTP credentials
4. Add to Railway environment variables

---

## 🧪 Testing Production

### Test Backend

```bash
# Health check
curl https://your-railway-url.up.railway.app/health

# Test signup
curl -X POST https://your-railway-url.up.railway.app/api/auth/institute/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test University",
    "email": "test@university.edu",
    "password": "TestPass123",
    "phone": "+1234567890",
    "address": "123 Test St",
    "type": "UNIVERSITY",
    "registrationNumber": "TEST-2024",
    "authorizedPersonName": "John Doe"
  }'
```

### Test Frontend

1. Visit your Vercel URL
2. Try to sign up
3. Try to login
4. Check browser console for errors

---

## 💰 Cost Breakdown

| Service | Plan | Cost | What For |
|---------|------|------|----------|
| **Vercel** | Hobby | FREE | Frontend hosting |
| **Railway** | Starter | $5/month | Backend API |
| **Supabase** | Free | FREE | PostgreSQL database |
| **Cloudinary** | Free | FREE | Image storage (25GB) |
| **Brevo** | Free | FREE | Email service (300/day) |

**Total**: **$5/month** for fully production-ready system!

---

## 🎉 Success Checklist

After deployment, verify:

- ✅ Frontend loads at Vercel URL
- ✅ Backend health check works
- ✅ Can sign up new institute
- ✅ Can login
- ✅ Can create students
- ✅ Can generate certificates
- ✅ Can verify certificates
- ✅ Database persists data (refresh page, data still there)
- ✅ Works on mobile
- ✅ HTTPS enabled (green lock icon)

---

## 🚨 Troubleshooting

### "Cannot connect to backend"
- Check VITE_API_URL in Vercel environment variables
- Check Railway deployment logs
- Verify DATABASE_URL in Railway variables

### "Database connection failed"
- Check Supabase project is active
- Verify DATABASE_URL is correct
- Run `npx prisma db push` in Railway

### "CORS error"
- Add your Vercel URL to Railway's FRONTEND_URL variable
- Redeploy Railway

---

## 📊 Monitoring

**Railway Dashboard**:
- View logs
- Monitor CPU/Memory usage
- See API requests

**Supabase Dashboard**:
- View database tables
- Run SQL queries
- Monitor database size

**Vercel Dashboard**:
- View deployments
- Check build logs
- See analytics

---

## 🔄 Making Updates

**Update Frontend**:
1. Push changes to GitHub
2. Vercel auto-deploys (1 minute)

**Update Backend**:
1. Push changes to GitHub
2. Railway auto-deploys (2-3 minutes)

**Update Database Schema**:
1. Modify `prisma/schema.prisma`
2. Push to GitHub
3. Railway will auto-run migrations

---

## ✅ Production Ready!

Your Credora system is now:
- 🌐 Accessible from anywhere
- 🔒 Secured with HTTPS
- 💾 Data persisted in cloud database
- 📧 Email notifications (if configured)
- 📊 Scalable architecture
- 💰 Cost-effective ($5/month)

**Ready for real users!** 🎉

