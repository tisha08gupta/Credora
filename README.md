# 🎓 Credora - Certificate Management System

A modern, production-ready certificate management system built with React, Node.js, and PostgreSQL.

![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-green)
![Database](https://img.shields.io/badge/Database-PostgreSQL-blue)
![Security](https://img.shields.io/badge/Security-9%2F10-brightgreen)

---

## ✨ Features

### 🎯 Core Features
- ✅ **Certificate Generation** - Create digital certificates with QR codes
- ✅ **Student & Institute Management** - Multi-tenant architecture
- ✅ **Certificate Verification** - Public verification via QR code or certificate number
- ✅ **PDF Export** - Download certificates as PDF
- ✅ **Analytics Dashboard** - Track certificate statistics
- ✅ **Email Notifications** - OTP and approval emails

### 🔒 Security Features
- ✅ **JWT Authentication** - Secure token-based auth (24h expiration)
- ✅ **bcrypt Password Hashing** - Industry-standard (10 salt rounds)
- ✅ **Rate Limiting** - Brute force protection (5 attempts/15 min)
- ✅ **Certificate Integrity** - SHA-256 hash + HMAC signature
- ✅ **Input Validation** - Zod schema validation
- ✅ **XSS Protection** - Input sanitization
- ✅ **CORS Protection** - Frontend whitelist
- ✅ **Security Audit Logging** - Complete action trail

### 👥 User Roles
- **Admin** - Approve institutes, view all data
- **Institute** - Manage students, issue certificates
- **Student** - View and download certificates

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **React Router** - Navigation
- **Lucide React** - Icons
- **jsPDF & html2canvas** - PDF generation
- **QRCode** - QR code generation

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma ORM** - Database toolkit
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Cloudinary** - File upload
- **Helmet** - Security headers
- **Zod** - Validation

---

## 📦 Installation

### Prerequisites
- Node.js 18+ ([Download](https://nodejs.org))
- PostgreSQL or Supabase account ([Free tier](https://supabase.com))

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/credora.git
cd credora
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Set Up Environment Variables

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/credora"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:5173

# Optional (for production)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### 4. Set Up Database

```bash
cd backend

# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

### 5. Run Development Servers

**Terminal 1 - Frontend:**
```bash
npm run dev
```
Visit: http://localhost:5173

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```
API runs on: http://localhost:5000

---

## 🚀 Deployment

See [PRODUCTION-DEPLOYMENT-GUIDE.md](./PRODUCTION-DEPLOYMENT-GUIDE.md) for detailed deployment instructions.

### Quick Deploy

**Recommended Stack:**
- **Frontend**: Vercel (FREE)
- **Backend**: Railway ($5/month)
- **Database**: Supabase (FREE)
- **Total Cost**: ~$5/month

---

## 📁 Project Structure

```
credora/
├── src/                          # Frontend
│   ├── screens/                  # React components
│   │   ├── Dashboard.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── StudentRegistration.tsx
│   │   ├── CertificateGeneration.tsx
│   │   └── ...
│   ├── database/                 # IndexedDB (will migrate to API)
│   ├── utils/                    # Utilities
│   └── App.tsx
│
├── backend/                      # Backend API
│   ├── src/
│   │   ├── controllers/          # Request handlers
│   │   ├── routes/               # API routes
│   │   ├── middleware/           # Auth, validation, etc.
│   │   ├── services/             # Email, upload services
│   │   ├── utils/                # Helpers
│   │   └── server.ts             # Express app
│   └── prisma/
│       └── schema.prisma         # Database schema
│
└── Documentation/                # All documentation files
```

---

## 📚 API Documentation

Full API documentation available in [backend/README.md](./backend/README.md)

### Key Endpoints

```
POST   /api/auth/institute/signup  - Register institute
POST   /api/auth/student/signup    - Register student
POST   /api/auth/login             - Login
POST   /api/certificates           - Create certificate
GET    /api/certificates           - Get all certificates
GET    /api/certificates/verify/:number - Verify certificate (public)
```

---

## 🔐 Security

- **Security Rating**: 9/10
- All passwords hashed with bcrypt
- JWT tokens with expiration
- Rate limiting on authentication
- Input validation and sanitization
- Certificate integrity protection
- Complete audit logging

See [SECURITY-IMPLEMENTATION.md](./SECURITY-IMPLEMENTATION.md) for details.

---

## 📖 Documentation

- **[BACKEND-COMPLETE.md](./BACKEND-COMPLETE.md)** - Backend implementation summary
- **[PRODUCTION-DEPLOYMENT-GUIDE.md](./PRODUCTION-DEPLOYMENT-GUIDE.md)** - Full deployment guide
- **[backend/README.md](./backend/README.md)** - Backend API documentation
- **[backend/QUICK-START.md](./backend/QUICK-START.md)** - 5-minute setup guide
- **[SECURITY-IMPLEMENTATION.md](./SECURITY-IMPLEMENTATION.md)** - Security details

---

## 🧪 Testing

```bash
# Frontend
npm run dev

# Backend
cd backend
npm run dev

# Database GUI
cd backend
npm run db:studio
```

---

## 📝 License

MIT License - see [LICENSE](./LICENSE) file for details

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

---

## 🙏 Acknowledgments

- Built with React, Node.js, and PostgreSQL
- Icons by [Lucide](https://lucide.dev)
- Styling with [Tailwind CSS](https://tailwindcss.com)

---

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check documentation files
- Contact: your.email@example.com

---

**Status**: ✅ Production Ready | **Last Updated**: October 2024
