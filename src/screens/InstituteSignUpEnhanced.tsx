import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Mail, Lock, Phone, MapPin, Globe, CheckCircle, AlertCircle, Upload, FileText, User, Key, Shield, ArrowRight, ArrowLeft } from 'lucide-react';
import { instituteDB, otpDB } from '../database/db';
import { hashPassword, validatePasswordStrength, sanitizeInput, logSecurityEvent } from '../utils/security';

const InstituteSignUpEnhanced: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    type: 'institute' as 'university' | 'college' | 'institute' | 'training-center',
    website: '',
    registrationNumber: '',
    authorizedPersonName: '',
    authorizedPersonId: '',
    addressProof: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [otpSent, setOtpSent] = useState(false);
  const [emailOTP, setEmailOTP] = useState('');
  const [phoneOTP, setPhoneOTP] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);

  const handleSendOTP = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Validate educational/organizational email
    const validDomains = ['.edu', '.ac.in', '.edu.in', '.ac.uk', '.org'];
    const hasValidDomain = validDomains.some(domain => formData.email.toLowerCase().endsWith(domain));
    
    if (!hasValidDomain) {
      setError('⚠️ Please use an official institutional email (.edu, .ac.in, .org, etc.)');
      return;
    }

    if (!formData.phone || formData.phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const existingInstitute = await instituteDB.findByEmail(formData.email);
      if (existingInstitute) {
        setError('An account with this email already exists');
        setLoading(false);
        return;
      }

      await otpDB.create(formData.email, formData.phone);
      setOtpSent(true);
      alert(`📧 OTP Sent Successfully!

Email OTP sent to: ${formData.email}
Phone OTP sent to: ${formData.phone}

⚠️ DEMO MODE: Check browser console for OTP codes.`);
    } catch (err) {
      console.error('OTP generation error:', err);
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!emailOTP || !phoneOTP) {
      setError('Please enter both OTPs');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const verified = await otpDB.verify(formData.email, emailOTP, phoneOTP);
      
      if (verified) {
        setOtpVerified(true);
        setStep(2);
        setError('');
        alert('✅ OTP Verified Successfully!\n\nPlease proceed to fill institute details and upload verification documents.');
      } else {
        setError('❌ Invalid OTP or OTP expired. Please request a new OTP.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Failed to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (field: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }

      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        setError('Only JPG, PNG, or PDF files are allowed');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          [field]: reader.result as string,
        });
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otpVerified) {
      setError('Please verify your email and phone first');
      return;
    }

    if (!formData.name || !formData.registrationNumber || !formData.authorizedPersonName || !formData.address) {
      setError('Please fill in all required fields');
      return;
    }

    if (!formData.authorizedPersonId || !formData.addressProof) {
      setError('Please upload all required documents (ID Proof and Address Proof)');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(formData.password);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.errors.join('. '));
      return;
    }

    setLoading(true);

    try {
      // Hash password before storing
      const hashedPassword = await hashPassword(formData.password);
      
      // Sanitize inputs
      const sanitizedName = sanitizeInput(formData.name);
      const sanitizedAuthPerson = sanitizeInput(formData.authorizedPersonName);
      
      const newInstitute = {
        id: `INST-${Date.now()}`,
        name: sanitizedName,
        email: formData.email,
        password: hashedPassword, // Store hashed password
        phone: formData.phone,
        address: formData.address,
        type: formData.type,
        website: formData.website || '',
        registrationDate: new Date().toISOString().split('T')[0],
        verificationCode: '',
        isVerified: false, // Requires admin approval
        registrationNumber: formData.registrationNumber,
        authorizedPersonName: sanitizedAuthPerson,
        authorizedPersonId: formData.authorizedPersonId,
        addressProof: formData.addressProof,
        submittedDate: new Date().toISOString().split('T')[0],
        approvalStatus: 'pending' as 'pending',
      };

      await instituteDB.add(newInstitute);
      
      // Log security event
      logSecurityEvent(
        'INSTITUTE_SIGNUP',
        formData.email,
        'Institute',
        { instituteName: sanitizedName, registrationNumber: formData.registrationNumber },
        true
      );

      alert(`🎉 Application Submitted Successfully!

Thank you, ${formData.name}!

✅ Your verification documents have been submitted.
✅ Your password has been securely encrypted.
⏳ Your application is now pending admin approval.
📧 You will receive an email once your account is verified.

Please wait for admin approval before logging in.`);

      navigate('/login');
    } catch (err) {
      console.error('Sign up error:', err);
      setError('Failed to create account. Please try again.');
      
      logSecurityEvent(
        'INSTITUTE_SIGNUP_FAILED',
        formData.email,
        'Institute',
        { error: String(err) },
        false
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center p-6">
      <div className="max-w-5xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl mb-4 shadow-2xl">
            <Building2 className="w-11 h-11 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-800 mb-2">Institute Registration</h1>
          <p className="text-gray-600 text-lg">Secure verification process for legitimate institutions</p>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>
                {otpVerified ? <CheckCircle className="w-5 h-5" /> : '1'}
              </div>
              <span className="font-semibold">OTP Verification</span>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400" />
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="font-semibold">Institute Details</span>
            </div>
          </div>
        </div>

        {/* Sign Up Form */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-10">
          {/* Security Notice */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-5 mb-8">
            <div className="flex items-start gap-3">
              <Shield className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-amber-900 mb-2">🔐 Enhanced Security Process</h3>
                <ul className="text-sm text-amber-800 space-y-1">
                  <li>✅ Official institutional email required (.edu, .ac.in, .org)</li>
                  <li>✅ OTP verification for email & phone</li>
                  <li>✅ Registration/Accreditation number verification</li>
                  <li>✅ Authorized person ID proof upload</li>
                  <li>✅ Address proof document upload</li>
                  <li>✅ Admin approval required before activation</li>
                </ul>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3 mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* STEP 1: OTP Verification */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Step 1: Verify Email & Phone</h2>
                
                {/* Institution Email */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Official Email Address * <span className="text-xs font-normal text-gray-500">(.edu, .ac.in, .org)</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="admin@university.edu"
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      required
                      disabled={otpSent}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Must be an official institutional email domain</p>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Official Contact Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 123-4567"
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      required
                      disabled={otpSent}
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={loading || !formData.email || !formData.phone}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        <Key className="w-5 h-5" />
                        Send OTP
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    {/* Email OTP */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Email OTP *
                      </label>
                      <input
                        type="text"
                        value={emailOTP}
                        onChange={(e) => setEmailOTP(e.target.value)}
                        placeholder="Enter 6-digit OTP from email"
                        maxLength={6}
                        className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-center text-2xl tracking-widest font-mono"
                        disabled={otpVerified}
                      />
                    </div>

                    {/* Phone OTP */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Phone OTP *
                      </label>
                      <input
                        type="text"
                        value={phoneOTP}
                        onChange={(e) => setPhoneOTP(e.target.value)}
                        placeholder="Enter 6-digit OTP from SMS"
                        maxLength={6}
                        className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-center text-2xl tracking-widest font-mono"
                        disabled={otpVerified}
                      />
                    </div>

                    {!otpVerified && (
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={handleVerifyOTP}
                          disabled={loading || !emailOTP || !phoneOTP}
                          className="flex-1 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                              Verifying...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              Verify OTP
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                            setEmailOTP('');
                            setPhoneOTP('');
                          }}
                          className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all"
                        >
                          Resend OTP
                        </button>
                      </div>
                    )}

                    {otpVerified && (
                      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                        <p className="text-green-800 font-medium">✅ Contact details verified! Click Next to continue.</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* STEP 2: Institute Details & Documents */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">Step 2: Institute Details & Documents</h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                </div>

                {/* Institution Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Institution Name *
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="ABC University / Institute"
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Type & Registration Number */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Institution Type *
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all appearance-none bg-white"
                        required
                      >
                        <option value="university">University</option>
                        <option value="college">College</option>
                        <option value="institute">Institute</option>
                        <option value="training-center">Training Center</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Registration / Accreditation Number *
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        name="registrationNumber"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                        placeholder="REG-123456"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Official registration or accreditation ID</p>
                  </div>
                </div>

                {/* Authorized Person Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Authorized Person's Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="authorizedPersonName"
                      value={formData.authorizedPersonName}
                      onChange={handleChange}
                      placeholder="Dr. John Smith (Principal/Director)"
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Principal, Director, or authorized signatory</p>
                </div>

                {/* Password Fields */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Min. 8 characters"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        required
                        minLength={8}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Re-enter password"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Address & Website */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Full Address *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Full institutional address"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Website (Optional)
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://www.university.edu"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Document Uploads */}
                <div className="border-t-2 border-gray-200 pt-6 mt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">📄 Required Documents</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Authorized Person ID Proof */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Authorized Person's ID Proof * <span className="text-xs font-normal">(JPG, PNG, PDF - Max 5MB)</span>
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('authorizedPersonId', e)}
                          className="hidden"
                          id="idProof"
                        />
                        <label
                          htmlFor="idProof"
                          className="flex items-center justify-center gap-3 px-4 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-gray-400" />
                          <span className="text-sm font-medium text-gray-600">
                            {formData.authorizedPersonId ? '✅ Uploaded' : 'Upload ID Proof'}
                          </span>
                        </label>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Government ID, Passport, or Staff ID</p>
                    </div>

                    {/* Address Proof */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Address Proof Document * <span className="text-xs font-normal">(JPG, PNG, PDF - Max 5MB)</span>
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('addressProof', e)}
                          className="hidden"
                          id="addressProof"
                        />
                        <label
                          htmlFor="addressProof"
                          className="flex items-center justify-center gap-3 px-4 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-gray-400" />
                          <span className="text-sm font-medium text-gray-600">
                            {formData.addressProof ? '✅ Uploaded' : 'Upload Address Proof'}
                          </span>
                        </label>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Utility bill, lease, or registration certificate</p>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || !formData.authorizedPersonId || !formData.addressProof}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Submit for Admin Approval
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-indigo-600 font-bold hover:text-indigo-700 hover:underline transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstituteSignUpEnhanced;
