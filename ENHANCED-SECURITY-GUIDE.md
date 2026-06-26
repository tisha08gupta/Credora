# 🔐 Enhanced Security & Verification System

## Overview
Credora now implements a **comprehensive multi-layer verification system** to prevent fake institute registrations and ensure only legitimate educational institutions can issue certificates.

---

## 🛡️ Security Features

### 1. **Official Email Domain Validation**
- ✅ Only accepts institutional email domains
- ✅ Validates: `.edu`, `.ac.in`, `.edu.in`, `.ac.uk`, `.org`
- ❌ Blocks: Personal emails (gmail, yahoo, etc.)

### 2. **Dual OTP Verification**
- 📧 **Email OTP**: 6-digit code sent to institutional email
- 📱 **Phone OTP**: 6-digit code sent to registered phone
- ⏱️ Expires in 10 minutes
- 🔒 Maximum 3 verification attempts
- ⚡ Real-time validation

### 3. **Document Upload Requirements**
All documents must be uploaded for verification:

| Document Type | Purpose | Format | Max Size |
|--------------|---------|--------|----------|
| **ID Proof** | Verify authorized person identity | JPG, PNG, PDF | 5MB |
| **Address Proof** | Verify institutional address | JPG, PNG, PDF | 5MB |

**Acceptable ID Proofs:**
- Government-issued ID
- Passport
- Staff ID card
- Driver's license

**Acceptable Address Proofs:**
- Utility bills
- Lease agreements
- Registration certificates
- Official letterheads

### 4. **Required Registration Information**

#### Basic Details
- **Institution Name**: Full official name
- **Institution Type**: University, College, Institute, Training Center
- **Email**: Official domain email
- **Phone**: Institutional contact number
- **Address**: Complete physical address
- **Website**: (Optional) Institutional website

#### Verification Details
- **Registration Number**: Official accreditation/registration ID
- **Authorized Person**: Full name of Principal/Director
- **Password**: Minimum 8 characters

---

## 📋 Registration Process

### **Step 1: Email & Phone Verification**

1. Enter official institutional email (must end with .edu, .ac.in, .org, etc.)
2. Enter institutional phone number
3. Click "Send OTP"
4. Check email and phone for OTP codes (in demo mode, check browser console)
5. Enter both 6-digit OTPs
6. Click "Verify OTP"

✅ Once verified, proceed to Step 2

### **Step 2: Institute Details & Documents**

1. Fill in all institutional information:
   - Institution name
   - Type (University/College/Institute/Training Center)
   - Registration/Accreditation number
   - Authorized person's name
   - Password (min 8 characters)
   - Address
   - Website (optional)

2. Upload required documents:
   - **Authorized Person's ID Proof**
   - **Address Proof Document**

3. Click "Submit for Admin Approval"

---

## ✅ Admin Approval Workflow

### Accessing Approvals
1. Login as admin
2. Navigate to **Dashboard** → **Institute Approvals**
3. Or use sidebar: **Institute Approvals**

### Approval Dashboard
Shows real-time statistics:
- Total Applications
- Pending Review
- Approved
- Rejected

### Review Process

#### Filter Applications
- **All**: View all applications
- **Pending**: Applications awaiting review
- **Approved**: Verified institutions
- **Rejected**: Denied applications

#### View Application Details
Click "View Details" to see:
- Basic information
- Registration details
- Uploaded documents (ID proof, Address proof)
- Download documents for verification

#### Approve Application
1. Review all details and documents
2. Verify authenticity
3. Click "Approve"
4. Institute can now login immediately

#### Reject Application
1. Click "Reject"
2. Enter detailed rejection reason (required)
3. Click "Confirm Rejection"
4. Applicant will see rejection reason when attempting to login

---

## 🔐 Login Methods

### **Method 1: Password Login (Traditional)**
1. Enter email
2. Enter password
3. Click "Sign In"

### **Method 2: OTP Login (More Secure)**
1. Click "Use OTP" toggle
2. Enter registered email
3. Click "Send OTP"
4. Enter Email OTP (from email)
5. Enter Phone OTP (from SMS)
6. Click "Verify & Login"

---

## 🚨 Security Validations

### During Registration
- ✅ Email format validation
- ✅ Educational domain verification
- ✅ Phone number format check
- ✅ Password strength (min 8 chars)
- ✅ Document size validation (max 5MB)
- ✅ Document type validation (JPG, PNG, PDF only)
- ✅ Duplicate email detection

### During Login
- ✅ Account existence check
- ✅ Approval status verification
- ✅ Password/OTP validation
- ✅ Session management

### Application Status Messages

| Status | Message | Can Login? |
|--------|---------|-----------|
| **Pending** | "Your application is pending admin approval" | ❌ No |
| **Approved** | Full access granted | ✅ Yes |
| **Rejected** | "Your application was rejected: [reason]" | ❌ No |

---

## 🎯 Benefits of Enhanced Security

### For Administrators
- ✅ Prevent fake institution registrations
- ✅ Verify legitimacy before granting access
- ✅ Maintain audit trail of all applications
- ✅ Review uploaded documents
- ✅ Control who can issue certificates

### For Legitimate Institutes
- ✅ Protected credential ecosystem
- ✅ Trusted certification platform
- ✅ Professional verification process
- ✅ OTP-based secure login option
- ✅ Transparent approval workflow

### For Students/Employers
- ✅ Trust in certificate authenticity
- ✅ Confidence in issuing institutions
- ✅ Verified organizational credentials
- ✅ Reduced certificate fraud

---

## 📊 Database Schema Updates

### Institute Interface (Extended)
```typescript
interface Institute {
  // Basic Info
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  type: 'university' | 'college' | 'institute' | 'training-center';
  website?: string;
  
  // Enhanced Verification Fields
  registrationNumber: string;        // Registration/Accreditation ID
  authorizedPersonName: string;      // Authorized person
  authorizedPersonId?: string;       // Base64 ID proof image
  addressProof?: string;             // Base64 address proof
  submittedDate: string;             // Application submission date
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;               // Admin who approved/rejected
  approvalDate?: string;             // Date of approval/rejection
  rejectionReason?: string;          // Reason if rejected
  
  // Legacy Fields
  registrationDate: string;
  verificationCode: string;
  isVerified: boolean;
  logo?: string;
}
```

### OTP Interface
```typescript
interface OTPRecord {
  id: string;
  email: string;
  phone: string;
  emailOTP: string;                  // 6-digit code
  phoneOTP: string;                  // 6-digit code
  createdAt: number;                 // Timestamp
  expiresAt: number;                 // 10 minutes expiry
  verified: boolean;
  attempts: number;                  // Max 3 attempts
}
```

---

## 🔧 Technical Implementation

### OTP Generation
- Random 6-digit codes
- Separate OTPs for email and phone
- 10-minute expiration
- Stored in IndexedDB
- Auto-cleanup of expired OTPs

### File Upload
- Client-side validation
- Base64 encoding for storage
- Size limit enforcement (5MB)
- Type validation (JPG, PNG, PDF)
- Inline preview in admin panel

### Multi-Step Form
- React state management
- Step-by-step validation
- Progress indicator
- Back navigation support

---

## 🚀 Demo Mode

### OTP Codes
In demo mode, OTP codes are logged to **browser console**:

```
🔐 OTP Generated:
📧 Email OTP for admin@university.edu: 123456
📱 Phone OTP for +1234567890: 654321
```

**Production**: Integrate with email service (SendGrid, SES) and SMS service (Twilio, SNS)

---

## 📱 Routes & Navigation

| Route | Component | Access |
|-------|-----------|--------|
| `/institute-signup` | InstituteSignUpEnhanced | Public |
| `/login` | LoginScreen (with OTP) | Public |
| `/institute-approvals` | InstituteApproval | Admin Only |
| `/dashboard` | Dashboard (with link) | Admin/Institute |

---

## ⚡ Quick Start Guide

### For New Institutes
1. Navigate to `/institute-signup`
2. Complete OTP verification
3. Fill in all details
4. Upload documents
5. Submit application
6. Wait for admin approval
7. Check email for approval notification
8. Login after approval

### For Admins
1. Login to admin account
2. Go to "Institute Approvals"
3. Review pending applications
4. View documents
5. Approve or reject with reason
6. Applicants notified automatically

---

## 🎨 UI/UX Features

- ✅ Modern gradient design
- ✅ Step-by-step progress indicator
- ✅ Real-time validation feedback
- ✅ Document preview
- ✅ Drag-and-drop file upload
- ✅ Responsive layout
- ✅ Loading states
- ✅ Success/error notifications
- ✅ Security badges and icons

---

## 📞 Support & Contact

For issues or questions:
- Check browser console for OTP codes (demo mode)
- Verify email domain is educational (.edu, .ac.in, etc.)
- Ensure documents are under 5MB
- Contact admin for approval status

---

**Last Updated**: January 2025  
**Version**: 2.0 - Enhanced Security Release
