import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Award, User, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { studentDB } from '../database/db';

const StudentLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const student = await studentDB.findByEmail(email);

      if (student && student.password === password) {
        localStorage.setItem('studentEmail', student.email);
        localStorage.setItem('studentName', student.name);
        localStorage.setItem('studentRole', 'student');
        navigate('/student-portal');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        {/* Logo & Branding */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Award className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">Credora</h1>
          <p className="text-purple-100 text-lg">Student Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Student Login</h2>
            <p className="text-gray-600 mt-2">Access your certificates and achievements</p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl"
            >
              <LogIn className="w-5 h-5" />
              Login to Portal
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 p-5 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
            <p className="text-xs font-bold text-purple-900 mb-3 uppercase tracking-wide">
              Demo Student Account
            </p>
            <div className="text-sm text-gray-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-purple-900">Email:</span>
                <span className="font-mono bg-white px-3 py-1 rounded text-xs">
                  student@demo.com
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-purple-900">Password:</span>
                <span className="font-mono bg-white px-3 py-1 rounded text-xs">student123</span>
              </div>
            </div>
          </div>

          {/* Admin Login Link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/login')}
              className="text-purple-600 hover:text-purple-700 font-medium text-sm"
            >
              Admin Login →
            </button>
          </div>
        </div>

        {/* Footer */}
        {/* Links */}
        <div className="mt-6 space-y-3 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <Link
              to="/student-signup"
              className="text-blue-600 font-bold hover:text-blue-700 hover:underline transition-colors"
            >
              Sign Up
            </Link>
          </p>
          <div className="pt-3 border-t border-gray-200">
            <button
              onClick={() => navigate('/login')}
              className="text-gray-600 hover:text-gray-800 font-medium text-sm"
            >
              ← Institute/Admin Login
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-white text-sm">
          <p className="text-purple-100">© 2025 Credora. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
