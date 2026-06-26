import localforage from 'localforage';

// Initialize IndexedDB stores
const studentsDB = localforage.createInstance({
  name: 'credora',
  storeName: 'students',
});

const coursesDB = localforage.createInstance({
  name: 'credora',
  storeName: 'courses',
});

const certificatesDB = localforage.createInstance({
  name: 'credora',
  storeName: 'certificates',
});

const usersDB = localforage.createInstance({
  name: 'credora',
  storeName: 'users',
});

const institutesDB = localforage.createInstance({
  name: 'credora',
  storeName: 'institutes',
});

const otpStoreDB = localforage.createInstance({
  name: 'credora',
  storeName: 'otp_store',
});

const verificationCodesDB = localforage.createInstance({
  name: 'credora',
  storeName: 'verification_codes',
});

// Student Interface
export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  enrollmentDate: string;
  photo?: string;
  password?: string; // For student login
  instituteId?: string; // Which institute this student belongs to
}

// Institute Interface
export interface Institute {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  registrationDate: string;
  type: 'university' | 'college' | 'institute' | 'training-center';
  website?: string;
  logo?: string;
  verificationCode: string; // Code used during registration
  isVerified: boolean; // Admin verification status
  // Enhanced verification fields
  registrationNumber: string; // Institute Registration/Accreditation Number
  authorizedPersonName: string;
  authorizedPersonId?: string; // Base64 ID proof image
  addressProof?: string; // Base64 address proof document
  submittedDate: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvalDate?: string;
  rejectionReason?: string;
}

// Verification Code Interface
export interface VerificationCode {
  id: string;
  code: string; // Unique verification code
  instituteName: string; // Pre-assigned institution name
  isUsed: boolean;
  usedBy?: string; // Institute ID that used this code
  createdDate: string;
  expiryDate?: string;
  createdByAdmin: string;
}

// OTP Interface
export interface OTPRecord {
  id: string;
  email: string;
  phone: string;
  emailOTP: string;
  phoneOTP: string;
  createdAt: number;
  expiresAt: number;
  verified: boolean;
  attempts: number;
}

// Course Interface
export interface Course {
  id: string;
  name: string;
  duration: string;
  description: string;
  instructor: string;
  startDate: string;
}

// Certificate Interface
export interface Certificate {
  id: string;
  certificateNumber: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  courseId: string;
  courseName: string;
  grade: string;
  completionDate: string;
  issueDate: string;
  qrCode: string;
  issuedBy: string;
  certificateImage?: string; // Base64 image of the uploaded certificate
  instituteId?: string; // Which institute issued this certificate
  instituteName?: string; // Institute name for display
  certificateHash?: string; // SHA-256 hash for integrity verification
  certificateSignature?: string; // HMAC signature for tamper detection
}

// Database Operations for Students
export const studentDB = {
  async add(student: Student) {
    await studentsDB.setItem(student.id, student);
    return student;
  },

  async get(id: string): Promise<Student | null> {
    return await studentsDB.getItem(id);
  },

  async getAll(): Promise<Student[]> {
    const students: Student[] = [];
    await studentsDB.iterate((value: any) => {
      students.push(value);
    });
    return students;
  },

  async update(id: string, student: Partial<Student>) {
    const existing = await studentsDB.getItem<Student>(id);
    if (existing) {
      const updated = { ...existing, ...student };
      await studentsDB.setItem(id, updated);
      return updated;
    }
    return null;
  },

  async delete(id: string) {
    await studentsDB.removeItem(id);
  },

  async findByEmail(email: string): Promise<Student | null> {
    let found: Student | null = null;
    await studentsDB.iterate((student: any) => {
      if (student.email === email) {
        found = student;
        return student;
      }
    });
    return found;
  },

  async getByInstitute(instituteId: string): Promise<Student[]> {
    const students: Student[] = [];
    await studentsDB.iterate((student: any) => {
      if (student.instituteId === instituteId) {
        students.push(student);
      }
    });
    return students;
  },
};

// Database Operations for Courses
export const courseDB = {
  async add(course: Course) {
    await coursesDB.setItem(course.id, course);
    return course;
  },

  async get(id: string): Promise<Course | null> {
    return await coursesDB.getItem(id);
  },

  async getAll(): Promise<Course[]> {
    const courses: Course[] = [];
    await coursesDB.iterate((value: any) => {
      courses.push(value);
    });
    return courses;
  },

  async update(id: string, course: Partial<Course>) {
    const existing = await coursesDB.getItem<Course>(id);
    if (existing) {
      const updated = { ...existing, ...course };
      await coursesDB.setItem(id, updated);
      return updated;
    }
    return null;
  },

  async delete(id: string) {
    await coursesDB.removeItem(id);
  },
};

// Database Operations for Certificates
export const certificateDB = {
  async add(certificate: Certificate) {
    await certificatesDB.setItem(certificate.id, certificate);
    return certificate;
  },

  async get(id: string): Promise<Certificate | null> {
    return await certificatesDB.getItem(id);
  },

  async getByCertificateNumber(certNumber: string): Promise<Certificate | null> {
    let found: Certificate | null = null;
    await certificatesDB.iterate((cert: any) => {
      if (cert.certificateNumber === certNumber) {
        found = cert;
        return cert;
      }
    });
    return found;
  },

  async getByStudentId(studentId: string): Promise<Certificate[]> {
    const certificates: Certificate[] = [];
    await certificatesDB.iterate((cert: any) => {
      if (cert.studentId === studentId) {
        certificates.push(cert);
      }
    });
    return certificates;
  },

  async getByStudentEmail(email: string): Promise<Certificate[]> {
    const certificates: Certificate[] = [];
    await certificatesDB.iterate((cert: any) => {
      if (cert.studentEmail === email || cert.studentId === email) {
        certificates.push(cert);
      }
    });
    return certificates;
  },

  async getAll(): Promise<Certificate[]> {
    const certificates: Certificate[] = [];
    await certificatesDB.iterate((value: any) => {
      certificates.push(value);
    });
    return certificates;
  },

  async getByInstitute(instituteId: string): Promise<Certificate[]> {
    const certificates: Certificate[] = [];
    await certificatesDB.iterate((cert: any) => {
      if (cert.instituteId === instituteId) {
        certificates.push(cert);
      }
    });
    return certificates;
  },

  async delete(id: string) {
    await certificatesDB.removeItem(id);
  },
};

// Database Operations for Institutes
export const instituteDB = {
  async add(institute: Institute) {
    await institutesDB.setItem(institute.id, institute);
    return institute;
  },

  async get(id: string): Promise<Institute | null> {
    return await institutesDB.getItem(id);
  },

  async getAll(): Promise<Institute[]> {
    const institutes: Institute[] = [];
    await institutesDB.iterate((value: any) => {
      institutes.push(value);
    });
    return institutes;
  },

  async findByEmail(email: string): Promise<Institute | null> {
    let found: Institute | null = null;
    await institutesDB.iterate((institute: any) => {
      if (institute.email === email) {
        found = institute;
        return institute;
      }
    });
    return found;
  },

  async update(id: string, institute: Partial<Institute>) {
    const existing = await institutesDB.getItem<Institute>(id);
    if (existing) {
      const updated = { ...existing, ...institute };
      await institutesDB.setItem(id, updated);
      return updated;
    }
    return null;
  },

  async delete(id: string) {
    await institutesDB.removeItem(id);
  },
};

// Database Operations for Verification Codes
export const verificationCodeDB = {
  async add(code: VerificationCode) {
    await verificationCodesDB.setItem(code.id, code);
    return code;
  },

  async get(id: string): Promise<VerificationCode | null> {
    return await verificationCodesDB.getItem(id);
  },

  async getAll(): Promise<VerificationCode[]> {
    const codes: VerificationCode[] = [];
    await verificationCodesDB.iterate((value: any) => {
      codes.push(value);
    });
    return codes;
  },

  async findByCode(code: string): Promise<VerificationCode | null> {
    let found: VerificationCode | null = null;
    await verificationCodesDB.iterate((verCode: any) => {
      if (verCode.code === code) {
        found = verCode;
        return verCode;
      }
    });
    return found;
  },

  async markAsUsed(code: string, instituteId: string) {
    const verCode = await this.findByCode(code);
    if (verCode) {
      verCode.isUsed = true;
      verCode.usedBy = instituteId;
      await verificationCodesDB.setItem(verCode.id, verCode);
      return verCode;
    }
    return null;
  },

  async delete(id: string) {
    await verificationCodesDB.removeItem(id);
  },
};

// Database Operations for OTP
export const otpDB = {
  async create(email: string, phone: string): Promise<OTPRecord> {
    // Generate 6-digit OTPs
    const emailOTP = Math.floor(100000 + Math.random() * 900000).toString();
    const phoneOTP = Math.floor(100000 + Math.random() * 900000).toString();
    
    const otpRecord: OTPRecord = {
      id: `OTP-${Date.now()}`,
      email,
      phone,
      emailOTP,
      phoneOTP,
      createdAt: Date.now(),
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      verified: false,
      attempts: 0,
    };
    
    await otpStoreDB.setItem(otpRecord.id, otpRecord);
    
    // In production, send OTP via email/SMS service
    // For demo, we'll log it to console
    console.log('🔐 OTP Generated:');
    console.log(`📧 Email OTP for ${email}: ${emailOTP}`);
    console.log(`📱 Phone OTP for ${phone}: ${phoneOTP}`);
    
    return otpRecord;
  },
  
  async findByEmail(email: string): Promise<OTPRecord | null> {
    let found: OTPRecord | null = null;
    await otpStoreDB.iterate((record: any) => {
      if (record.email === email && !record.verified && record.expiresAt > Date.now()) {
        found = record;
        return record;
      }
    });
    return found;
  },
  
  async verify(email: string, emailOTP: string, phoneOTP: string): Promise<boolean> {
    const record = await this.findByEmail(email);
    
    if (!record) {
      return false;
    }
    
    if (record.expiresAt < Date.now()) {
      return false;
    }
    
    if (record.attempts >= 3) {
      return false;
    }
    
    record.attempts++;
    
    if (record.emailOTP === emailOTP && record.phoneOTP === phoneOTP) {
      record.verified = true;
      await otpStoreDB.setItem(record.id, record);
      return true;
    }
    
    await otpStoreDB.setItem(record.id, record);
    return false;
  },
  
  async cleanup(): Promise<void> {
    const now = Date.now();
    const toDelete: string[] = [];
    
    await otpStoreDB.iterate((record: any, key: string) => {
      if (record.expiresAt < now || record.verified) {
        toDelete.push(key);
      }
    });
    
    for (const key of toDelete) {
      await otpStoreDB.removeItem(key);
    }
  },
};

// Initialize default admin user
export const initializeDefaultData = async () => {
  const adminExists = await usersDB.getItem('admin');
  
  if (!adminExists) {
    await usersDB.setItem('admin', {
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      name: 'Administrator',
    });
  }

  // Add demo student
  const studentsCount = await studentDB.getAll();
  if (studentsCount.length === 0) {
    await studentDB.add({
      id: 'STU-001',
      name: 'Demo Student',
      email: 'student@demo.com',
      phone: '+1234567890',
      enrollmentDate: '2024-01-15',
      password: 'student123',
    });
  }

  // Add demo course
  const coursesCount = await courseDB.getAll();
  if (coursesCount.length === 0) {
    await courseDB.add({
      id: 'CRS-001',
      name: 'Web Development Fundamentals',
      duration: '12 weeks',
      description: 'Learn HTML, CSS, JavaScript and React',
      instructor: 'Dr. Sarah Johnson',
      startDate: '2024-01-15',
    });
  }

  // Add demo certificate for the student
  const certificatesCount = await certificateDB.getAll();
  if (certificatesCount.length === 0) {
    // Generate QR code for the certificate
    const QRCode = (await import('qrcode')).default;
    const qrCodeDataUrl = await QRCode.toDataURL('CRT-123456', { width: 300 });
    
    await certificateDB.add({
      id: 'CERT-001',
      certificateNumber: 'CRT-123456',
      studentId: 'STU-001',
      studentName: 'Demo Student',
      studentEmail: 'student@demo.com',
      courseId: 'CRS-001',
      courseName: 'Web Development Fundamentals',
      grade: 'A',
      completionDate: '2024-03-15',
      issueDate: '2024-03-16',
      qrCode: qrCodeDataUrl,
      issuedBy: 'Administrator',
      certificateImage: '',
    });
  }

  // Initialize verification codes for demo
  const verCodesCount = await verificationCodeDB.getAll();
  if (verCodesCount.length === 0) {
    // Add 5 demo verification codes
    const demoInstitutes = [
      { name: 'Harvard University', code: 'CREDORA-HARVARD-2024' },
      { name: 'MIT', code: 'CREDORA-MIT-2024' },
      { name: 'Stanford University', code: 'CREDORA-STANFORD-2024' },
      { name: 'Oxford University', code: 'CREDORA-OXFORD-2024' },
      { name: 'Cambridge University', code: 'CREDORA-CAMBRIDGE-2024' },
    ];

    for (let i = 0; i < demoInstitutes.length; i++) {
      await verificationCodeDB.add({
        id: `VC-${i + 1}`,
        code: demoInstitutes[i].code,
        instituteName: demoInstitutes[i].name,
        isUsed: false,
        createdDate: new Date().toISOString().split('T')[0],
        createdByAdmin: 'admin',
      });
    }
  }
};

export default {
  studentDB,
  courseDB,
  certificateDB,
  instituteDB,
  verificationCodeDB,
  otpDB,
  initializeDefaultData,
};
