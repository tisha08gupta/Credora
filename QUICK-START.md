# 🚀 Quick Start Guide - Enhanced Security System

## 📍 Access URLs

- **Application**: `http://localhost:5174/`
- **Institute Signup**: `http://localhost:5174/institute-signup`
- **Login**: `http://localhost:5174/login`
- **Admin Approvals**: `http://localhost:5174/institute-approvals` (admin only)

---

## 🎯 Testing the New System

### STEP 1: Register a New Institute

1. **Go to**: `http://localhost:5174/institute-signup`

2. **Fill in contact details:**
   - Email: `admin@harvard.edu` (must end with .edu, .ac.in, or .org)
   - Phone: `+1234567890`

3. **Click**: "Send OTP"

4. **Open Browser Console** (F12 → Console tab)
   - Look for: 🔐 OTP Generated
   - Copy both OTP codes

5. **Enter OTPs:**
   - Email OTP: (from console)
   - Phone OTP: (from console)

6. **Click**: "Verify OTP"

7. **Fill institute details:**
   - Name: Harvard University
   - Type: University
   - Registration Number: REG-123456
   - Authorized Person: Dr. John Smith
   - Password: Password123
   - Confirm Password: Password123
   - Address: 123 Main St, Cambridge, MA
   - Website: https://www.harvard.edu (optional)

8. **Upload documents:**
   - ID Proof: Any JPG/PNG/PDF under 5MB
   - Address Proof: Any JPG/PNG/PDF under 5MB

9. **Click**: "Submit for Admin Approval"

10. **Result**: ✅ Application submitted! Status is now "Pending"

---

### STEP 2: Admin Approval

1. **Login as Admin:**
   - Go to: `http://localhost:5174/login`
   - Username: `admin`
   - Password: `admin123`

2. **Navigate to Approvals:**
   - Click "Institute Approvals" in sidebar
   - OR Dashboard → "Institute Approvals" button

3. **See Pending Application:**
   - Application card shows Harvard University
   - Status badge: "PENDING"

4. **View Details:**
   - Click "View Details" button
   - See all information
   - View uploaded documents
   - Download documents if needed

5. **Approve:**
   - Click "Approve Application" button
   - ✅ Institution is now active!

   **OR Reject:**
   - Click "Reject Application" button
   - Enter reason: "Invalid registration number"
   - Click "Confirm Rejection"
   - ❌ Institution is rejected

---

### STEP 3: Institute Login

#### Option A: Password Login
1. Go to: `http://localhost:5174/login`
2. Enter email: `admin@harvard.edu`
3. Enter password: `Password123`
4. Click "Sign In"
5. ✅ Logged in to dashboard!

#### Option B: OTP Login (More Secure)
1. Go to: `http://localhost:5174/login`
2. Click "Use OTP" toggle
3. Enter email: `admin@harvard.edu`
4. Click "Send OTP"
5. Check browser console for OTP codes
6. Enter Email OTP and Phone OTP
7. Click "Verify & Login"
8. ✅ Logged in to dashboard!

---

## ⚠️ Important Notes

### OTP Codes (Demo Mode)
- OTPs are displayed in **Browser Console** (F12 → Console tab)
- In production, OTPs would be sent via:
  - Email (SendGrid, SES, Mailgun)
  - SMS (Twilio, SNS, Nexmo)

### Email Domains
Only these domains are accepted:
- ✅ `.edu` (e.g., admin@university.edu)
- ✅ `.ac.in` (e.g., principal@college.ac.in)
- ✅ `.edu.in` (e.g., admin@institute.edu.in)
- ✅ `.ac.uk` (e.g., director@university.ac.uk)
- ✅ `.org` (e.g., admin@training.org)
- ❌ Gmail, Yahoo, Hotmail, etc. (BLOCKED)

### Document Upload
- **Max size**: 5MB per file
- **Formats**: JPG, PNG, PDF only
- **Required**: Both ID proof and Address proof

### Application Status
- **Pending**: Cannot login, waiting for admin
- **Approved**: Can login and use system
- **Rejected**: Cannot login, see rejection reason

---

## 🎨 What You'll See

### Institute Signup Page
- Modern gradient design
- Step-by-step progress (1: OTP → 2: Details)
- Security badge with requirements
- Real-time validation
- File upload with preview

### Admin Approval Page
- Statistics dashboard:
  - Total Applications
  - Pending Review
  - Approved
  - Rejected
- Filter tabs (All, Pending, Approved, Rejected)
- Application cards with actions
- Document preview modal

### Login Page
- Toggle between Password and OTP
- Clean OTP input (6-digit centered)
- Resend OTP button
- Status-based error messages

---

## 🔧 Troubleshooting

### Issue: OTP not showing
**Solution**: Open Browser Console (F12 → Console tab)

### Issue: Email validation error
**Solution**: Use institutional domain (.edu, .ac.in, .org)

### Issue: File upload error
**Solution**: Check file size (max 5MB) and format (JPG, PNG, PDF)

### Issue: Cannot login after signup
**Solution**: Wait for admin approval. Check application status.

### Issue: "Application pending" message
**Solution**: Admin must approve your application first

### Issue: "Application rejected" message
**Solution**: Read rejection reason. Contact admin or re-register.

---

## 📋 Checklist for Complete Test

- [ ] Register new institute with OTP verification
- [ ] Upload ID proof document
- [ ] Upload address proof document
- [ ] Submit application
- [ ] Login as admin
- [ ] View pending application
- [ ] Review documents
- [ ] Approve application
- [ ] Logout from admin
- [ ] Login as institute (password method)
- [ ] Logout
- [ ] Login as institute (OTP method)
- [ ] Access dashboard successfully

---

## 🎯 Key Features to Test

1. **Email Domain Validation**
   - Try: admin@gmail.com → Should fail
   - Try: admin@university.edu → Should pass

2. **OTP Verification**
   - Generate OTP
   - Enter wrong OTP → Should fail
   - Enter correct OTP → Should pass

3. **Document Upload**
   - Upload file > 5MB → Should fail
   - Upload .txt file → Should fail
   - Upload .jpg file < 5MB → Should pass

4. **Admin Approval**
   - View pending applications
   - Approve → Institute can login
   - Reject → Institute cannot login

5. **Login Status Checks**
   - Pending application → Cannot login
   - Approved application → Can login
   - Rejected application → Cannot login

---

## 🌟 Expected User Experience

### For New Institutes
1. Professional multi-step registration
2. Clear security requirements
3. Real-time validation feedback
4. Transparent approval status
5. Secure login options

### For Admins
1. Centralized approval dashboard
2. Easy document review
3. Simple approve/reject workflow
4. Audit trail of decisions
5. Statistics at a glance

---

## 📞 Demo Accounts

### Admin
- Email: `admin`
- Password: `admin123`
- Access: Full system + Institute Approvals

### Staff (Demo)
- Email: `staff`
- Password: `staff123`
- Access: Basic features

### Verifier (Demo)
- Email: `verifier`
- Password: `verifier123`
- Access: Verification features

---

## ✅ Success Indicators

You'll know it's working when:
- ✅ Email validation blocks non-educational domains
- ✅ OTP codes appear in console after clicking "Send OTP"
- ✅ Both OTPs required to proceed
- ✅ Document upload accepts only JPG/PNG/PDF under 5MB
- ✅ Application shows "Pending" status after submission
- ✅ Admin can view all application details
- ✅ Admin can approve/reject applications
- ✅ Approved institutes can login
- ✅ Pending institutes see "waiting for approval" message
- ✅ Rejected institutes see rejection reason
- ✅ OTP login works as alternative to password

---

## 🚀 Ready to Test!

**Current Status:**
- ✅ Development server running on `http://localhost:5174/`
- ✅ All features implemented
- ✅ Database schema updated
- ✅ UI/UX polished
- ✅ Documentation complete

**Start testing now!** 🎉
