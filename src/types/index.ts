// User types
export interface User {
  id: number;
  username: string;
  role: 'Admin' | 'Staff' | 'Verifier';
  full_name: string;
  email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  rememberMe?: boolean;
}

// Student types
export interface Student {
  id: number;
  student_id: string;
  name: string;
  roll_no?: string;
  email?: string;
  contact?: string;
  photo_path?: string;
  created_at: string;
  updated_at: string;
  created_by?: number;
}

export interface StudentEnrollment {
  id: number;
  student_id: number;
  course_id: number;
  enrollment_date: string;
  completion_date?: string;
  grade?: string;
  status: 'Active' | 'Completed' | 'Dropped';
  created_at: string;
}

// Course types
export interface Course {
  id: number;
  course_code: string;
  course_name: string;
  duration?: string;
  department?: string;
  instructor?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number;
}

// Certificate types
export interface Certificate {
  id: number;
  certificate_number: string;
  student_id: number;
  course_id: number;
  template_id?: number;
  grade?: string;
  completion_date?: string;
  issue_date: string;
  verification_hash: string;
  qr_code_path?: string;
  pdf_path?: string;
  status: 'Valid' | 'Invalid' | 'Revoked';
  remarks?: string;
  serial_number?: string;
  created_at: string;
  updated_at: string;
  created_by?: number;
}

export interface CertificateWithDetails extends Certificate {
  student_name?: string;
  course_name?: string;
  template_name?: string;
}

// Template types
export interface CertificateTemplate {
  id: number;
  template_name: string;
  course_id?: number;
  html_content: string;
  css_content?: string;
  logo_path?: string;
  signature_path?: string;
  seal_path?: string;
  background_path?: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number;
}

// Settings types
export interface Setting {
  id: number;
  key: string;
  value: string;
  category?: string;
  updated_at: string;
  updated_by?: number;
}

export interface OrganizationSettings {
  institute_name: string;
  institute_address: string;
  institute_contact: string;
  institute_email: string;
  logo_path?: string;
  seal_path?: string;
}

// Audit Log types
export interface AuditLog {
  id: number;
  user_id?: number;
  action: string;
  entity_type?: string;
  entity_id?: number;
  details?: string;
  ip_address?: string;
  timestamp: string;
}

// Dashboard stats
export interface DashboardStats {
  totalCertificates: number;
  pendingApprovals: number;
  studentsRegistered: number;
  activeCourses: number;
  recentActivities: AuditLog[];
}

// Search filters
export interface SearchFilters {
  searchTerm?: string;
  courseId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}

// Backup types
export interface Backup {
  id: number;
  backup_path: string;
  backup_size: number;
  created_at: string;
  created_by?: number;
}
