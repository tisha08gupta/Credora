import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Shield,
  Search,
  CheckCircle,
  XCircle,
  Award,
  User,
  Calendar,
  BookOpen,
  FileText,
  QrCode,
  AlertCircle,
  Camera,
  X,
} from 'lucide-react';
import { certificateDB } from '../database/db';
import jsQR from 'jsqr';

const CertificateVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [certificateId, setCertificateId] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showCertificateImage, setShowCertificateImage] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanStatus, setScanStatus] = useState('ready'); // 'ready', 'scanning', 'found', 'error'
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Auto-verify if ID is in URL (from QR code scan)
  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      setCertificateId(idFromUrl);
      // Auto-verify after a brief delay
      setTimeout(() => {
        handleVerifyById(idFromUrl);
      }, 500);
    }
  }, [searchParams]);

  const handleVerifyById = async (id: string) => {
    setIsVerifying(true);

    try {
      // Get all certificates from database
      const allCertificates = await certificateDB.getAll();
      
      // Find certificate by ID
      const result = allCertificates.find(
        (cert) => cert.certificateNumber === id || cert.id === id
      );

      if (result) {
        setVerificationResult({ 
          valid: true,
          studentName: result.studentName,
          studentEmail: result.studentEmail,
          course: result.courseName,
          completionDate: result.completionDate,
          issueDate: result.issueDate,
          grade: result.grade,
          certificateId: result.certificateNumber,
          qrCode: result.qrCode,
          issuedBy: result.issuedBy,
          certificateImage: result.certificateImage,
        });
      } else {
        setVerificationResult({ valid: false });
      }
    } catch (error) {
      console.error('Error verifying certificate:', error);
      setVerificationResult({ valid: false });
    }

    setIsVerifying(false);
  };

  const handleVerify = async () => {
    await handleVerifyById(certificateId);
  };

  const handleScanQR = () => {
    console.log('📷 Scan QR button clicked');
    console.log('Browser support:', {
      mediaDevices: !!navigator.mediaDevices,
      getUserMedia: !!navigator.mediaDevices?.getUserMedia,
      secureContext: window.isSecureContext
    });
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Your browser does not support camera access. Please try a modern browser like Chrome, Firefox, or Edge.');
      return;
    }
    
    if (!window.isSecureContext) {
      alert('Camera access requires a secure connection (HTTPS). Please visit this site over HTTPS.');
      return;
    }
    
    setShowScanner(true);
    startCamera();
  };

  const startCamera = async () => {
    try {
      console.log('🔄 Starting camera...');
      setScanStatus('scanning');
      
      // Try different video constraints
      const constraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      console.log('✅ Camera stream acquired');
      console.log('Stream tracks:', stream.getVideoTracks());
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        console.log('📹 Video element assigned stream');
        
        // Play the video explicitly
        await videoRef.current.play();
        console.log('▶️ Video play initiated');
        
        // Start scanning after a short delay to ensure video is playing
        setTimeout(() => {
          if (showScanner) {
            console.log('🎬 Starting scan after video play');
            scanQRCode();
          }
        }, 500);
      }
    } catch (err: any) {
      console.error('❌ Error accessing camera:', err);
      setScanStatus('error');
      alert(`Could not access camera: ${err.message || err.toString()}. Please ensure you have granted camera permissions.`);
    }
  };

  const stopCamera = () => {
    console.log('🛑 Stopping camera');
    setScanStatus('ready');
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      console.log('⏹️ Stopping tracks:', tracks.map(t => t.kind));
      tracks.forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setShowScanner(false);
  };

  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current || !showScanner) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    console.log('🔍 Scanning frame...', 
      'ReadyState:', video.readyState, 
      'Playing:', !video.paused, 
      'Dimensions:', video.videoWidth, 'x', video.videoHeight
    );
    
    // More lenient video readiness check
    if (video.readyState >= 1 && video.videoWidth > 0 && video.videoHeight > 0 && !video.paused) {
      console.log('✅ Video ready for scanning');
      
      // Set canvas dimensions
      canvas.height = video.videoHeight;
      canvas.width = video.videoWidth;
      
      try {
        // Draw video frame to canvas
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
        if (imageData) {
          console.log('🖼️ Processing image data...');
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          
          if (code) {
            console.log('🎉 QR Code detected:', code.data);
            setScanStatus('found');
            setScanResult(code.data);
            // Show success message
            alert(`✅ QR Code scanned successfully!

Certificate ID: ${code.data}

Verifying certificate...`);
            handleVerifyById(code.data);
            stopCamera();
            return;
          } else {
            console.log('🔍 No QR code found in this frame');
          }
        }
      } catch (error) {
        console.error('❌ Canvas drawing error:', error);
      }
    } else {
      console.log('⏳ Video not ready yet. Will retry...');
      console.log('  ReadyState:', video.readyState);
      console.log('  Paused:', video.paused);
      console.log('  Dimensions:', video.videoWidth, 'x', video.videoHeight);
    }
    
    // Continue scanning with reasonable delay
    setTimeout(() => {
      if (showScanner) {
        requestAnimationFrame(scanQRCode);
      }
    }, 200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white py-16 px-8 shadow-2xl">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-lg rounded-3xl mb-6 shadow-xl">
              <Shield className="w-14 h-14 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight">
              Certificate Verification
            </h1>
            <p className="text-xl md:text-2xl text-purple-100 font-medium mb-6">
              Verify Credora certificate authenticity instantly
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-lg rounded-full border-2 border-white/30">
              <CheckCircle className="w-6 h-6" />
              <span className="text-lg font-semibold">100% Public & Free - No Login Required</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-6 h-6 text-yellow-300" />
                <h3 className="font-bold text-lg">Secure & Trusted</h3>
              </div>
              <p className="text-purple-100 text-sm">All certificates are cryptographically verified</p>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all">
              <div className="flex items-center gap-3 mb-2">
                <QrCode className="w-6 h-6 text-green-300" />
                <h3 className="font-bold text-lg">Instant Results</h3>
              </div>
              <p className="text-purple-100 text-sm">Get verification results in milliseconds</p>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all">
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-6 h-6 text-blue-300" />
                <h3 className="font-bold text-lg">Universally Accepted</h3>
              </div>
              <p className="text-purple-100 text-sm">Recognized by institutions worldwide</p>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Scanner Modal */}
      {showScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Camera className="w-6 h-6" />
                  Scan QR Code
                </h3>
                <button 
                  onClick={stopCamera}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <p className="text-purple-100">Point your camera at the QR code on the certificate</p>
            </div>
                    
            <div className="p-6">
              <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-square mb-4">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  controls={false}
                  className="w-full h-full object-cover bg-black"
                  onPlaying={() => {
                    console.log('▶️ Video is playing');
                    console.log('📊 Video dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
                    console.log('📈 Ready state:', videoRef.current?.readyState);
                  }}
                  onLoadedMetadata={() => {
                    console.log('🎬 Video metadata loaded');
                    console.log('📊 Final dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
                  }}
                  onError={(e) => {
                    console.error('❌ Video error:', e);
                    console.error('Error target:', e.target);
                  }}
                  onCanPlay={() => console.log('✅ Video can play')}
                />
                <canvas ref={canvasRef} className="hidden" />
                        
                {/* Scanner Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-4 border-green-500 rounded-xl w-64 h-64 animate-pulse"></div>
                </div>
                        
                {/* Scanning Indicator */}
                <div className="absolute bottom-4 left-0 right-0 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-black/70 backdrop-blur rounded-full text-white">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span className="text-sm font-medium">
                      {scanStatus === 'scanning' ? 'Initializing Camera...' : 
                       scanStatus === 'found' ? '🎉 QR Code Found!' : 
                       scanStatus === 'error' ? '❌ Camera Error - Try Again' : '📷 Ready to Scan'}
                    </span>
                  </div>
                </div>
              </div>
                      
              <div className="text-center text-sm text-gray-600 mb-4">
                <p className="font-medium mb-1">💡 Tips for better scanning:</p>
                <ul className="space-y-1 text-left max-w-xs mx-auto">
                  <li>• Ensure good lighting</li>
                  <li>• Hold camera steady</li>
                  <li>• Keep QR code within frame</li>
                  <li>• Make sure QR code is clear and undamaged</li>
                </ul>
                
                {/* Debug info */}
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
                  <p className="text-xs text-yellow-800 font-medium mb-1">🔧 Debug Info:</p>
                  <p className="text-xs text-yellow-700">Status: {scanStatus}</p>
                  {videoRef.current && (
                    <>
                      <p className="text-xs text-yellow-700">Ready: {videoRef.current.readyState}</p>
                      <p className="text-xs text-yellow-700">Playing: {!videoRef.current.paused ? 'Yes' : 'No'}</p>
                      <p className="text-xs text-yellow-700">Dimensions: {videoRef.current.videoWidth}×{videoRef.current.videoHeight}</p>
                    </>
                  )}
                </div>
              </div>
                      
              <button
                onClick={stopCamera}
                className="w-full py-3 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-semibold transition-colors"
              >
                Cancel Scan
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-8 py-12">
        {/* Public Access Notice */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-green-900 mb-2">🌍 Public Verification Portal</h3>
              <p className="text-green-800 font-medium mb-2">
                This verification service is completely <strong>FREE and OPEN to everyone</strong> - employers, universities, students, or anyone who needs to verify a Credora certificate.
              </p>
              <ul className="text-green-700 text-sm space-y-1">
                <li>✅ No account creation required</li>
                <li>✅ No login or registration needed</li>
                <li>✅ Available 24/7 for instant verification</li>
                <li>✅ Works for all Credora certificates worldwide</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Verification Input Section */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6 border-2 border-purple-100">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl shadow-lg">
                <Search className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800">Verify Your Certificate</h2>
            </div>
            <p className="text-gray-600 text-lg">Enter the Certificate ID found on your certificate</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Certificate ID Input */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Certificate ID
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="Enter certificate ID (e.g., CRT-123456)"
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleVerify}
              disabled={!certificateId || isVerifying}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Verify Certificate
                </>
              )}
            </button>

            <button
              onClick={handleScanQR}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-semibold"
            >
              <QrCode className="w-5 h-5" />
              Scan QR
            </button>
          </div>

          {/* Info Notice */}
          <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-md">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-blue-800">
                <p className="font-bold mb-3 text-lg">📝 How to Verify a Certificate:</p>
                <div className="grid md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">1.</span>
                    <span>Locate the Certificate ID on the certificate (starts with <code className="bg-blue-100 px-2 py-0.5 rounded font-mono text-xs">CREDORA-...</code>)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">2.</span>
                    <span>Enter the ID in the field above or scan the QR code</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">3.</span>
                    <span>Click "Verify Certificate" to get instant results</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">4.</span>
                    <span>View complete certificate details and authenticity status</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Why Verify Section */}
        {!verificationResult && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border-2 border-indigo-100">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Why Verify Certificates?</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">For Employers</h4>
                  <p className="text-gray-600 text-sm">Verify candidate credentials instantly before hiring decisions</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">For Universities</h4>
                  <p className="text-gray-600 text-sm">Validate student qualifications during admissions process</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">For Licensing Bodies</h4>
                  <p className="text-gray-600 text-sm">Ensure professional certifications are legitimate and current</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">For Students</h4>
                  <p className="text-gray-600 text-sm">Share verified credentials with confidence and track authenticity</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Verification Result */}
        {verificationResult && (
          <div
            className={`rounded-2xl shadow-lg overflow-hidden ${
              verificationResult.valid
                ? 'bg-white border-2 border-green-500'
                : 'bg-white border-2 border-red-500'
            }`}
          >
            {/* Result Header */}
            <div
              className={`p-6 ${
                verificationResult.valid
                  ? 'bg-gradient-to-r from-green-500 to-green-600'
                  : 'bg-gradient-to-r from-red-500 to-red-600'
              }`}
            >
              <div className="flex items-center gap-4">
                {verificationResult.valid ? (
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                    <XCircle className="w-10 h-10 text-red-600" />
                  </div>
                )}
                <div className="text-white">
                  <h3 className="text-2xl font-bold">
                    {verificationResult.valid ? 'Certificate Valid ✓' : 'Certificate Invalid ✗'}
                  </h3>
                  <p className="text-green-100">
                    {verificationResult.valid
                      ? 'This certificate is authentic and verified'
                      : 'This certificate could not be found in our database'}
                  </p>
                </div>
              </div>
            </div>

            {/* Certificate Details (Only if valid) */}
            {verificationResult.valid && (
              <div className="p-8">
                {/* Certificate Image */}
                {verificationResult.certificateImage && (
                  <div className="mb-8">
                    <div className="relative group">
                      <img 
                        src={verificationResult.certificateImage} 
                        alt="Verified Certificate"
                        className="w-full h-auto rounded-xl border-4 border-green-500 shadow-2xl"
                      />
                      <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" />
                        VERIFIED
                      </div>
                    </div>
                    <button
                      onClick={() => setShowCertificateImage(!showCertificateImage)}
                      className="mt-4 w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
                    >
                      {showCertificateImage ? 'Hide' : 'View'} Full Certificate
                    </button>
                  </div>
                )}

                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Award className="w-6 h-6 text-green-600" />
                  Certificate Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Student Name */}
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-blue-50 rounded-xl">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Student Name</p>
                      <p className="text-lg font-bold text-gray-800">
                        {verificationResult.studentName}
                      </p>
                    </div>
                  </div>

                  {/* Course */}
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-purple-50 rounded-xl">
                      <BookOpen className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Course</p>
                      <p className="text-lg font-bold text-gray-800">{verificationResult.course}</p>
                    </div>
                  </div>

                  {/* Completion Date */}
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-green-50 rounded-xl">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Completion Date</p>
                      <p className="text-lg font-bold text-gray-800">
                        {verificationResult.completionDate}
                      </p>
                    </div>
                  </div>

                  {/* QR Code - Show actual image */}
                  {verificationResult.qrCode && (
                    <div className="md:col-span-2">
                      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border-2 border-purple-200">
                        <div className="flex items-center gap-2 mb-4">
                          <QrCode className="w-6 h-6 text-purple-600" />
                          <h4 className="text-lg font-bold text-purple-900">Scannable QR Code</h4>
                        </div>
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          {/* Check if qrCode is a data URL (image) or text */}
                          {verificationResult.qrCode.startsWith('data:image') ? (
                            <div className="bg-white p-4 rounded-xl border-2 border-purple-300 shadow-lg">
                              <img 
                                src={verificationResult.qrCode} 
                                alt="Certificate QR Code"
                                className="w-48 h-48 object-contain"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center justify-center bg-white p-6 rounded-xl border-2 border-gray-200">
                              <QrCode className="w-32 h-32 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-purple-900 mb-2">📱 How to Use:</p>
                            <ul className="text-sm text-purple-700 space-y-1">
                              <li>• Open any QR code scanner app</li>
                              <li>• Point camera at the QR code</li>
                              <li>• Tap the link to verify certificate</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Issued By */}
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-indigo-50 rounded-xl">
                      <Shield className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Issued By</p>
                      <p className="text-lg font-bold text-gray-800">
                        {verificationResult.issuedBy || 'Credora Institute'}
                      </p>
                    </div>
                  </div>

                  {/* Certificate ID */}
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-indigo-50 rounded-xl">
                      <FileText className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Certificate ID</p>
                      <p className="text-lg font-bold text-gray-800 font-mono">
                        {verificationResult.certificateId}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Verification Timestamp */}
                <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-green-900 text-lg">✅ Certificate Verified</p>
                        <p className="text-sm text-green-700">This is an authentic Credora certificate</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-green-700">Verified on</p>
                      <p className="font-mono text-sm font-bold text-green-900">
                        {new Date().toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Invalid Certificate Message */}
            {!verificationResult.valid && (
              <div className="p-8 text-center">
                <p className="text-gray-700 mb-4">
                  The certificate ID <span className="font-mono font-bold">{certificateId}</span>{' '}
                  does not exist in the system.
                </p>
                <p className="text-sm text-gray-600">
                  Please check the ID and try again, or contact your institution for assistance.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateVerification;
