import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCodeGenerator from 'qrcode';
import {
  Award,
  FileText,
  User,
  BookOpen,
  CheckCircle,
  QrCode,
  Sparkles,
  Upload,
  Camera,
  X,
  Image,
  Mail,
} from 'lucide-react';
import { certificateDB, studentDB, instituteDB } from '../database/db';
import { generateCertificateHash, generateCertificateSignature, sanitizeInput, logSecurityEvent } from '../utils/security';

const CertificateGeneration: React.FC = () => {
  const navigate = useNavigate();
  const [certificateImage, setCertificateImage] = useState<string | null>(null);
  const [generatedId, setGeneratedId] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [qrCodeImage, setQrCodeImage] = useState<string>(''); // Store QR code image
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [courseName, setCourseName] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [instituteId, setInstituteId] = useState('');
  const [instituteName, setInstituteName] = useState('');

  useEffect(() => {
    loadInstituteInfo();
  }, []);

  const loadInstituteInfo = async () => {
    const email = localStorage.getItem('username');
    const storedInstituteName = localStorage.getItem('instituteName');
    const role = localStorage.getItem('userRole');

    setInstituteName(storedInstituteName || 'Institute');

    if (role === 'Institute' && email) {
      const institute = await instituteDB.findByEmail(email);
      if (institute) {
        setInstituteId(institute.id);
      }
    }
  };

  const handleGenerateCertificate = async () => {
    if (!certificateImage) {
      alert('Please upload a certificate first');
      return;
    }
    if (!studentName || !courseName) {
      alert('Please enter student name and course name');
      return;
    }
    if (!studentEmail) {
      alert('Please enter student email address');
      return;
    }

    try {
      // Generate unique ID
      const uniqueId = `CREDORA-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Generate verification URL
      const verificationUrl = `${window.location.origin}/verify?id=${uniqueId}`;
      
      // Generate actual QR code image
      const qrCodeDataUrl = await QRCodeGenerator.toDataURL(verificationUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      setGeneratedId(uniqueId);
      setQrCode(verificationUrl);
      setQrCodeImage(qrCodeDataUrl);

      // Sanitize inputs
      const sanitizedStudentName = sanitizeInput(studentName);
      const sanitizedCourseName = sanitizeInput(courseName);

      // Check if student exists, if not create student record
      let student = await studentDB.findByEmail(studentEmail);
      let studentId = '';
      
      if (!student) {
        // Create new student record associated with this institute
        studentId = `STU-${Date.now()}`;
        await studentDB.add({
          id: studentId,
          name: sanitizedStudentName,
          email: studentEmail,
          phone: '',
          enrollmentDate: new Date().toISOString().split('T')[0],
          password: 'student123', // Default password
          instituteId: instituteId, // Associate with current institute
        });
      } else {
        studentId = student.id;
      }

      // Prepare certificate data
      const certificateData = {
        id: uniqueId,
        certificateNumber: uniqueId,
        studentId: studentId,
        studentName: sanitizedStudentName,
        studentEmail: studentEmail,
        courseId: '',
        courseName: sanitizedCourseName,
        grade: '',
        completionDate: new Date().toISOString().split('T')[0],
        issueDate: new Date().toISOString().split('T')[0],
        qrCode: qrCodeDataUrl, // Store QR code image
        issuedBy: localStorage.getItem('username') || 'Institute',
        certificateImage: certificateImage, // Save the uploaded image
        instituteId: instituteId, // Link certificate to institute
        instituteName: instituteName, // Store institute name for display
      };

      // Generate certificate hash for integrity
      const certificateHash = generateCertificateHash({
        certificateNumber: uniqueId,
        studentName: sanitizedStudentName,
        studentEmail: studentEmail,
        courseName: sanitizedCourseName,
        completionDate: certificateData.completionDate,
        issueDate: certificateData.issueDate,
        issuedBy: certificateData.issuedBy,
        instituteId: instituteId,
      });

      // Generate certificate signature
      const certificateSignature = generateCertificateSignature(certificateData);

      // Save certificate to database with hash and signature
      await certificateDB.add({
        ...certificateData,
        certificateHash,
        certificateSignature,
      });
      
      // Log security event
      logSecurityEvent(
        'CERTIFICATE_GENERATED',
        localStorage.getItem('username') || '',
        'Institute',
        {
          certificateId: uniqueId,
          studentEmail,
          courseName: sanitizedCourseName,
          instituteId,
        },
        true
      );

      setShowSuccess(true);
      alert(`✅ Certificate saved successfully!

Unique ID: ${uniqueId}
Verification URL: ${verificationUrl}

🔒 Certificate secured with:
✅ SHA-256 Hash: ${certificateHash.substring(0, 16)}...
✅ Digital Signature: ${certificateSignature.substring(0, 16)}...
📱 QR Code generated - Students can scan it to verify!

📧 Student can login with:
Email: ${studentEmail}
Password: student123`);
    } catch (error) {
      console.error('Error saving certificate:', error);
      alert('Error generating certificate. Please try again.');
      
      logSecurityEvent(
        'CERTIFICATE_GENERATION_FAILED',
        localStorage.getItem('username') || '',
        'Institute',
        { error: String(error) },
        false
      );
    }
  };

  const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCertificateImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please select a valid image file');
    }
  };

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCertificateImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
    setCertificateImage(null);
    setGeneratedId('');
    setQrCode('');
    setQrCodeImage('');
    setStudentName('');
    setStudentEmail('');
    setCourseName('');
    setShowSuccess(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 flex items-center gap-2"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Upload Certificate</h1>
          <p className="text-gray-600">
            Upload institute certificates and generate unique verification ID & QR code
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-50 rounded-xl">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Certificate Details</h2>
            </div>

            <form className="space-y-6">
              {/* Student Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Student Name *
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter student full name"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              {/* Student Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Student Email Address *
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">📝 Student will use this email to login and view their certificate</p>
              </div>

              {/* Course Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Course/Program Name *
                </label>
                <div className="relative group">
                  <BookOpen className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="text"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="Enter course or program name"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              {/* Certificate Upload Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-dashed border-purple-300 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Image className="w-6 h-6 text-purple-600" />
                  <h3 className="font-bold text-purple-900">Upload Certificate Image</h3>
                </div>
                
                {certificateImage ? (
                  <div className="relative group">
                    <img 
                      src={certificateImage} 
                      alt="Certificate" 
                      className="w-full h-64 object-contain rounded-lg border-2 border-purple-200 bg-white"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setCertificateImage(null)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Remove Certificate
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-4 border-2 border-dashed border-purple-300 hover:border-purple-400 rounded-lg bg-white hover:bg-purple-50 transition-all flex flex-col items-center gap-2 text-purple-700 hover:text-purple-800 font-medium"
                    >
                      <Upload className="w-6 h-6" />
                      Upload from Device
                      <span className="text-xs text-purple-600">Click to select certificate image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="w-full py-4 border-2 border-dashed border-green-300 hover:border-green-400 rounded-lg bg-white hover:bg-green-50 transition-all flex flex-col items-center gap-2 text-green-700 hover:text-green-800 font-medium"
                    >
                      <Camera className="w-6 h-6" />
                      Capture with Camera
                      <span className="text-xs text-green-600">Take a photo of the certificate</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCertificateUpload}
                      className="hidden"
                    />
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleCameraCapture}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6">
                {showSuccess && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-600 hover:bg-gray-700 text-white rounded-xl transition-all shadow-lg font-semibold"
                  >
                    <X className="w-5 h-5" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleGenerateCertificate}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl font-semibold transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate ID & QR Code
                </button>
              </div>
            </form>
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            {/* Info Box */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-blue-900 mb-2">🎯 How Credora Works</h3>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>✓ Institutes upload completed certificates</li>
                    <li>✓ System generates unique ID and QR code</li>
                    <li>✓ All data stored locally (offline-first)</li>
                    <li>✓ Anyone can verify certificate authenticity</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Generated Certificate Info */}
            {showSuccess && generatedId ? (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden animate-fade-in">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-4">
                  <h3 className="text-white font-bold text-lg flex items-center gap-2">
                    <CheckCircle className="w-6 h-6" />
                    Certificate Generated Successfully!
                  </h3>
                </div>

                <div className="p-8 space-y-6">
                  {/* Certificate Image */}
                  {certificateImage && (
                    <div className="border-4 border-green-500 rounded-xl overflow-hidden">
                      <img 
                        src={certificateImage} 
                        alt="Certificate" 
                        className="w-full h-auto object-contain bg-gray-50"
                      />
                    </div>
                  )}

                  {/* Generated Details */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Student Name</p>
                      <p className="text-lg font-bold text-gray-800">{studentName}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Course Name</p>
                      <p className="text-lg font-bold text-gray-800">{courseName}</p>
                    </div>

                    <div className="border-t-2 border-blue-200 pt-4">
                      <p className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <Award className="w-5 h-5" />
                        Unique Certificate ID
                      </p>
                      <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                        <p className="font-mono font-bold text-blue-600 text-lg break-all">{generatedId}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-green-900 mb-2 flex items-center gap-2">
                        <QrCode className="w-5 h-5" />
                        Scannable QR Code
                      </p>
                      <div className="bg-white p-6 rounded-lg border-2 border-green-300 flex flex-col items-center">
                        {qrCodeImage && (
                          <img 
                            src={qrCodeImage} 
                            alt="Certificate QR Code"
                            className="w-48 h-48 object-contain"
                          />
                        )}
                        <p className="text-xs text-gray-600 mt-3 text-center">📱 Scan this QR code with any QR scanner app</p>
                      </div>
                      <div className="mt-3 bg-white p-3 rounded-lg border-2 border-gray-200">
                        <p className="text-xs font-semibold text-gray-700 mb-1">Verification URL:</p>
                        <p className="font-mono text-green-600 text-xs break-all">{qrCode}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                    <p className="text-sm text-yellow-800">
                      <strong>📝 Note:</strong> Save this certificate ID. Students can use it to verify their certificate anytime!
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-12 flex flex-col items-center justify-center text-center min-h-[500px]">
                <Award className="w-24 h-24 text-gray-300 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Certificate Yet</h3>
                <p className="text-gray-600 mb-4">
                  Upload a certificate image, enter student details, and click "Generate ID & QR Code"
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Sparkles className="w-4 h-4" />
                  <span>Unique ID and QR code will be generated automatically</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateGeneration;
