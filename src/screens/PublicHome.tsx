import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Award, CheckCircle, QrCode, ArrowRight, Users, Building2, GraduationCap } from 'lucide-react';

const PublicHome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 opacity-90"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCAxLjc5IDQgNCA0IDQtMS43OSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-8 py-24 text-center text-white">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-white/20 backdrop-blur-lg rounded-3xl mb-8 shadow-2xl">
            <Shield className="w-16 h-16 text-white" />
          </div>
          
          <h1 className="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight">
            Welcome to <span className="text-yellow-300">Credora</span>
          </h1>
          
          <p className="text-2xl md:text-3xl text-purple-100 font-medium mb-8 max-w-3xl mx-auto">
            The trusted platform for secure certificate verification and management
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button
              onClick={() => navigate('/verify')}
              className="group flex items-center gap-3 px-10 py-5 bg-white text-purple-600 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
            >
              <Shield className="w-7 h-7" />
              Verify Certificate
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button
              onClick={() => navigate('/student-signup')}
              className="flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white border-2 border-green-400 rounded-2xl font-bold text-xl hover:from-green-600 hover:to-emerald-600 shadow-lg transition-all duration-300"
            >
              <Users className="w-7 h-7" />
              Student Sign Up
            </button>
            
            <button
              onClick={() => navigate('/institute-signup')}
              className="flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-2 border-indigo-400 rounded-2xl font-bold text-xl hover:from-indigo-600 hover:to-purple-600 shadow-lg transition-all duration-300"
            >
              <Building2 className="w-7 h-7" />
              Institute Sign Up
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <button
              onClick={() => navigate('/student-login')}
              className="flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-lg text-white border-2 border-white/40 rounded-xl font-semibold text-lg hover:bg-white/30 transition-all duration-300"
            >
              Student Login
            </button>
            
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-lg text-white border-2 border-white/40 rounded-xl font-semibold text-lg hover:bg-white/30 transition-all duration-300"
            >
              Institute Login
            </button>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-lg">
            <CheckCircle className="w-6 h-6 text-green-300" />
            <span className="text-purple-100">Trusted by 10,000+ institutions worldwide</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Why Choose Credora?
          </h2>
          <p className="text-xl text-gray-600">
            The most trusted certificate verification system in the industry
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {/* Feature 1 */}
          <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-purple-100">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="w-9 h-9 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">100% Secure</h3>
            <p className="text-gray-600 leading-relaxed">
              All certificates are cryptographically verified and tamper-proof. Your credentials are protected with industry-leading security.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-indigo-100">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
              <QrCode className="w-9 h-9 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Instant Verification</h3>
            <p className="text-gray-600 leading-relaxed">
              Verify any certificate in seconds using QR codes or certificate IDs. No registration required for public verification.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-blue-100">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6">
              <Award className="w-9 h-9 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Globally Recognized</h3>
            <p className="text-gray-600 leading-relaxed">
              Credora certificates are accepted and trusted by employers, universities, and institutions worldwide.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">Ready to Verify a Certificate?</h2>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Our public verification portal is free and accessible to everyone. No login required!
          </p>
          <button
            onClick={() => navigate('/verify')}
            className="inline-flex items-center gap-3 px-12 py-6 bg-white text-purple-600 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
          >
            <Shield className="w-7 h-7" />
            Start Verification Now
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Who Uses Credora */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Who Uses Credora?
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by organizations across industries
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-2xl bg-purple-50 hover:bg-purple-100 transition-all">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-9 h-9 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Universities</h3>
              <p className="text-gray-600 text-sm">Academic institutions worldwide</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-indigo-50 hover:bg-indigo-100 transition-all">
              <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-9 h-9 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Employers</h3>
              <p className="text-gray-600 text-sm">HR departments & recruiters</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-all">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-9 h-9 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Licensing Bodies</h3>
              <p className="text-gray-600 text-sm">Professional certification authorities</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-green-50 hover:bg-green-100 transition-all">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-9 h-9 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Students</h3>
              <p className="text-gray-600 text-sm">Certificate holders & learners</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">Credora</span>
          </div>
          <p className="text-gray-400 mb-6">
            Secure, trusted, and globally recognized certificate verification
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <button onClick={() => navigate('/verify')} className="hover:text-purple-400 transition-colors">
              Verify Certificate
            </button>
            <button onClick={() => navigate('/student-login')} className="hover:text-purple-400 transition-colors">
              Student Portal
            </button>
            <button onClick={() => navigate('/login')} className="hover:text-purple-400 transition-colors">
              Institute Login
            </button>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800">
            <p className="text-gray-500 text-sm">
              © 2024 Credora. All rights reserved. | Trusted worldwide for certificate authentication.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicHome;
