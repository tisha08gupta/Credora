import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Award,
  Shield,
  Search,
  Settings,
  LogOut,
  Home,
  BarChart3,
  CheckCircle,
  Clock,
  BookOpen,
  Bell,
  Menu,
  X,
  Building2,
} from 'lucide-react';
import { studentDB, certificateDB, instituteDB } from '../database/db';
import { isSessionValid, clearSession, getSessionTimeRemaining } from '../utils/security';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [instituteId, setInstituteId] = useState('');
  const [instituteName, setInstituteName] = useState('');
  const [stats, setStats] = useState({
    totalCertificates: 0,
    activeStudents: 0,
    pendingRequests: 0,
    verifiedToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    const storedRole = localStorage.getItem('userRole');
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const storedInstituteName = localStorage.getItem('instituteName');

    // Check session validity
    if (!isAuthenticated || !isSessionValid()) {
      clearSession();
      navigate('/login');
      return;
    }

    setUsername(storedUsername || 'User');
    setUserRole(storedRole || 'Staff');
    setInstituteName(storedInstituteName || '');

    // Load institute-specific data
    loadInstituteData(storedUsername || '', storedRole || '');

    const timer = setInterval(() => {
      setCurrentTime(new Date());
      
      // Check session expiration every minute
      if (!isSessionValid()) {
        clearSession();
        alert('⏰ Your session has expired. Please login again.');
        navigate('/login');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const loadInstituteData = async (email: string, role: string) => {
    setLoading(true);
    try {
      // If logged in as institute, get their specific data
      if (role === 'Institute') {
        const institute = await instituteDB.findByEmail(email);
        if (institute) {
          setInstituteId(institute.id);
          
          // Get institute-specific students
          const students = await studentDB.getByInstitute(institute.id);
          
          // Get institute-specific certificates
          const certificates = await certificateDB.getByInstitute(institute.id);
          
          // Calculate today's certificates
          const today = new Date().toISOString().split('T')[0];
          const todayCerts = certificates.filter(cert => cert.issueDate === today);
          
          setStats({
            totalCertificates: certificates.length,
            activeStudents: students.length,
            pendingRequests: 0, // Can be calculated based on your needs
            verifiedToday: todayCerts.length,
          });
        }
      } else {
        // Admin sees all data
        const allStudents = await studentDB.getAll();
        const allCertificates = await certificateDB.getAll();
        const today = new Date().toISOString().split('T')[0];
        const todayCerts = allCertificates.filter(cert => cert.issueDate === today);
        
        setStats({
          totalCertificates: allCertificates.length,
          activeStudents: allStudents.length,
          pendingRequests: 47, // Demo value
          verifiedToday: todayCerts.length,
        });
      }
    } catch (error) {
      console.error('Error loading institute data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession(); // Clear secure session
    navigate('/login');
  };

  const statsData = [
    {
      title: 'Total Certificates',
      value: loading ? '...' : stats.totalCertificates.toString(),
      change: '+12.5%',
      icon: Award,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      lightColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Active Students',
      value: loading ? '...' : stats.activeStudents.toString(),
      change: '+8.2%',
      icon: Users,
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      lightColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: 'Pending Requests',
      value: loading ? '...' : stats.pendingRequests.toString(),
      change: '-3.1%',
      icon: Clock,
      color: 'bg-gradient-to-br from-orange-500 to-orange-600',
      lightColor: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
    {
      title: 'Verified Today',
      value: loading ? '...' : stats.verifiedToday.toString(),
      change: '+15.3%',
      icon: CheckCircle,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      lightColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
  ];

  const recentActivities = [
    {
      type: 'Certificate Issued',
      student: 'John Doe',
      course: 'Web Development',
      time: '5 minutes ago',
      icon: Award,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      type: 'Student Registered',
      student: 'Jane Smith',
      course: 'Data Science',
      time: '15 minutes ago',
      icon: Users,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      type: 'Certificate Verified',
      student: 'Mike Johnson',
      course: 'UI/UX Design',
      time: '32 minutes ago',
      icon: Shield,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      type: 'Course Added',
      student: 'System Admin',
      course: 'Machine Learning',
      time: '1 hour ago',
      icon: BookOpen,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
  ];

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard', active: true },
    { icon: Users, label: 'Students', path: '/students' },
    { icon: Award, label: 'Generate', path: '/generate' },
    { icon: Shield, label: 'Verify', path: '/verify' },
    { icon: Building2, label: 'Institute Approvals', path: '/institute-approvals' },
    { icon: BarChart3, label: 'Reports', path: '/reports' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white shadow-2xl transition-all duration-300 z-50 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              {sidebarOpen ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-800">Credora</h1>
                    <p className="text-xs text-gray-500">Credential System</p>
                  </div>
                </div>
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center mx-auto">
                  <Award className="w-6 h-6 text-white" />
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item, index) => (
                <li key={index}>
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      item.active
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span className="font-medium">{item.label}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-gray-200">
            <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-semibold">
                  {username.charAt(0).toUpperCase()}
                </span>
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{username}</p>
                  <p className="text-xs text-gray-500">{userRole}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Welcome back, {username}!</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {currentTime.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}{' '}
                  • {currentTime.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                  />
                </div>
                {/* Notifications */}
                <button className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <Bell className="w-6 h-6 text-gray-600" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsData.map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.lightColor}`}>
                    <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activities */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Recent Activities</h3>
                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <div className={`p-3 rounded-xl ${activity.bg}`}>
                      <activity.icon className={`w-5 h-5 ${activity.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800">{activity.type}</p>
                      <p className="text-sm text-gray-600">
                        {activity.student} • {activity.course}
                      </p>
                    </div>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => navigate('/generate')}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                  <Award className="w-5 h-5" />
                  <span className="font-medium">Generate Certificate</span>
                </button>
                <button 
                  onClick={() => navigate('/students')}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                  <Users className="w-5 h-5" />
                  <span className="font-medium">Add Student</span>
                </button>
                <button 
                  onClick={() => navigate('/institute-approvals')}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                  <Building2 className="w-5 h-5" />
                  <span className="font-medium">Institute Approvals</span>
                </button>
                <button 
                  onClick={() => navigate('/verify')}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">Verify Certificate</span>
                </button>
                <button 
                  onClick={() => navigate('/reports')}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                  <BarChart3 className="w-5 h-5" />
                  <span className="font-medium">View Reports</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
