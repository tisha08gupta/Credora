import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Download,
  Share2,
  Eye,
  Calendar,
  BookOpen,
  User,
  LogOut,
  QrCode,
} from 'lucide-react';
import { certificateDB, studentDB, Certificate } from '../database/db';

const StudentPortal: React.FC = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<any>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  useEffect(() => {
    const studentEmail = localStorage.getItem('studentEmail');
    const studentName = localStorage.getItem('studentName');

    if (!studentEmail) {
      navigate('/student-login');
      return;
    }

    loadStudentData(studentEmail);
  }, [navigate]);

  const loadStudentData = async (email: string) => {
    const studentData = await studentDB.findByEmail(email);
    setStudent(studentData);

    // Load certificates by email
    const studentCerts = await certificateDB.getByStudentEmail(email);
    setCertificates(studentCerts);
  };

  const handleLogout = () => {
    localStorage.removeItem('studentEmail');
    localStorage.removeItem('studentName');
    localStorage.removeItem('studentRole');
    navigate('/student-login');
  };

  const handleDownload = (cert: Certificate) => {
    alert(`Download certificate ${cert.certificateNumber} as PDF`);
  };

  const handleShare = (cert: Certificate) => {
    const shareText = `I have successfully completed ${cert.courseName}! Certificate ID: ${cert.certificateNumber}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Certificate',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Certificate link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Award className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Credora</h1>
              <p className="text-sm text-gray-600">Student Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold text-gray-800">{student?.name || 'Student'}</p>
              <p className="text-sm text-gray-500">{student?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 mb-8 text-white">
          <h2 className="text-3xl font-bold mb-2">Welcome, {student?.name}! 🎓</h2>
          <p className="text-blue-100">
            View and download your certificates. Share your achievements with the world!
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Certificates</p>
                <p className="text-3xl font-bold text-gray-800">{certificates.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-50 rounded-xl">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Courses Completed</p>
                <p className="text-3xl font-bold text-gray-800">{certificates.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-50 rounded-xl">
                <User className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Member Since</p>
                <p className="text-xl font-bold text-gray-800">{student?.enrollmentDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">My Certificates</h3>
          
          {certificates.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <Award className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h4 className="text-xl font-bold text-gray-800 mb-2">No Certificates Yet</h4>
              <p className="text-gray-600">
                Complete your courses to earn certificates that will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden"
                >
                  {/* Certificate Image Preview */}
                  {cert.certificateImage ? (
                    <div className="h-48 overflow-hidden bg-gray-100">
                      <img 
                        src={cert.certificateImage} 
                        alt={cert.courseName}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-32 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <Award className="w-16 h-16 text-white opacity-80" />
                    </div>
                  )}

                  {/* Certificate Details */}
                  <div className="p-6">
                    <h4 className="text-xl font-bold text-gray-800 mb-2">{cert.courseName}</h4>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        Completed: {cert.completionDate}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 font-mono text-xs">
                        ID: {cert.certificateNumber.length > 25 ? cert.certificateNumber.substring(0, 25) + '...' : cert.certificateNumber}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedCert(cert)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors text-sm font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => handleDownload(cert)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors text-sm font-medium"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleShare(cert)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors text-sm font-medium"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certificate Preview Modal */}
        {selectedCert && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-800">Certificate Preview</h3>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {/* Certificate Image or Design */}
              {selectedCert.certificateImage ? (
                <div className="p-6">
                  <img 
                    src={selectedCert.certificateImage} 
                    alt={selectedCert.courseName}
                    className="w-full h-auto rounded-xl border-4 border-blue-500 shadow-lg"
                  />
                  <div className="mt-6 grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Certificate ID:</p>
                      <p className="font-mono text-blue-600 text-sm break-all">{selectedCert.certificateNumber}</p>
                    </div>
                    {selectedCert.qrCode && (
                      <div className="p-4 bg-green-50 rounded-xl">
                        <p className="text-sm font-semibold text-gray-700 mb-2">📱 Scannable QR Code:</p>
                        {selectedCert.qrCode.startsWith('data:image') ? (
                          <img 
                            src={selectedCert.qrCode} 
                            alt="Certificate QR Code"
                            className="w-32 h-32 object-contain mx-auto"
                          />
                        ) : (
                          <QrCode className="w-32 h-32 text-gray-400 mx-auto" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 border-8 border-double border-blue-600 m-6 bg-gradient-to-br from-blue-50 to-indigo-50">
                  <div className="text-center space-y-6">
                    <div className="flex justify-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                        <Award className="w-12 h-12 text-white" />
                      </div>
                    </div>

                    <div>
                      <h2 className="text-4xl font-bold text-gray-800 mb-2">Credora</h2>
                      <p className="text-lg text-gray-600">Certificate of Completion</p>
                    </div>

                    <div className="space-y-4 py-6">
                      <p className="text-gray-700">This is to certify that</p>
                      <p className="text-3xl font-bold text-blue-600">{selectedCert.studentName}</p>
                      <p className="text-gray-700">has successfully completed the course</p>
                      <p className="text-2xl font-bold text-gray-800">{selectedCert.courseName}</p>
                      <p className="text-gray-700">
                        on {selectedCert.completionDate}
                      </p>
                    </div>

                    <div className="pt-8 border-t border-gray-300 flex justify-between items-end">
                      <div className="text-left">
                        <div className="w-40 border-t-2 border-gray-800 mb-2"></div>
                        <p className="text-sm font-semibold text-gray-700">Authorized Signature</p>
                        <p className="text-xs text-gray-500">Issue Date: {selectedCert.issueDate}</p>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        {selectedCert.qrCode && selectedCert.qrCode.startsWith('data:image') ? (
                          <img 
                            src={selectedCert.qrCode} 
                            alt="QR Code"
                            className="w-20 h-20 object-contain"
                          />
                        ) : (
                          <QrCode className="w-16 h-16 text-gray-600" />
                        )}
                        <p className="text-xs text-gray-500">Scan to verify</p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-mono text-gray-500 mb-1">Certificate ID</p>
                        <p className="text-sm font-bold text-gray-700">
                          {selectedCert.certificateNumber}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="p-6 border-t border-gray-200 flex gap-3">
                <button
                  onClick={() => handleDownload(selectedCert)}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors font-semibold"
                >
                  <Download className="w-5 h-5" />
                  Download PDF
                </button>
                <button
                  onClick={() => handleShare(selectedCert)}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors font-semibold"
                >
                  <Share2 className="w-5 h-5" />
                  Share Certificate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentPortal;
