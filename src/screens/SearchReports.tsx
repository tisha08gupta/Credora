import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  Users,
  Award,
  Calendar,
  Download,
  Filter,
  FileText,
  Eye,
  Search,
} from 'lucide-react';
import { certificateDB, studentDB, instituteDB } from '../database/db';

const SearchReports: React.FC = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('thisMonth');
  const [certificates, setCertificates] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const email = localStorage.getItem('username');
      const role = localStorage.getItem('userRole');

      if (role === 'Institute' && email) {
        // Load institute-specific data
        const institute = await instituteDB.findByEmail(email);
        if (institute) {
          const [certsData, studentsData] = await Promise.all([
            certificateDB.getByInstitute(institute.id),
            studentDB.getByInstitute(institute.id)
          ]);
          setCertificates(certsData);
          setStudents(studentsData);
        }
      } else {
        // Admin sees all data
        const [certsData, studentsData] = await Promise.all([
          certificateDB.getAll(),
          studentDB.getAll()
        ]);
        setCertificates(certsData);
        setStudents(studentsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCertificates = certificates.filter(cert =>
    cert.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.courseName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    {
      label: 'Total Certificates Issued',
      value: certificates.length.toString(),
      change: '+12.5%',
      icon: Award,
      color: 'blue',
    },
    {
      label: 'Active Students',
      value: students.length.toString(),
      change: '+8.2%',
      icon: Users,
      color: 'green',
    },
    {
      label: 'Completion Rate',
      value: certificates.length > 0 ? '100%' : '0%',
      change: '+3.1%',
      icon: TrendingUp,
      color: 'purple',
    },
    {
      label: 'This Month',
      value: certificates.filter(c => {
        const issueDate = new Date(c.issueDate);
        const now = new Date();
        return issueDate.getMonth() === now.getMonth() && issueDate.getFullYear() === now.getFullYear();
      }).length.toString(),
      change: '+15.3%',
      icon: Calendar,
      color: 'orange',
    },
  ];

  const handleExport = () => {
    const dataStr = JSON.stringify(certificates, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certificates-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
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
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Reports & Analytics</h1>
          <p className="text-gray-600">
            View comprehensive reports and analytics - all data stored offline
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search certificates..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-gray-300 transition-colors"
              >
                <option value="today">Today</option>
                <option value="thisWeek">This Week</option>
                <option value="thisMonth">This Month</option>
                <option value="thisYear">This Year</option>
                <option value="all">All Time</option>
              </select>
            </div>

            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg font-semibold transform hover:scale-[1.02] active:scale-[0.98]">
              <Download className="w-5 h-5" />
              Export Report
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-${stat.color}-50 rounded-xl`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
                <span className={`text-sm font-semibold ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                </span>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Charts Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Chart 1 */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Certificates by Month</h3>
            <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-2" />
                <p className="text-gray-600">Chart visualization would appear here</p>
              </div>
            </div>
          </div>

          {/* Chart 2 */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Completion Rate Trend</h3>
            <div className="h-64 flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
              <div className="text-center">
                <TrendingUp className="w-16 h-16 text-green-400 mx-auto mb-2" />
                <p className="text-gray-600">Chart visualization would appear here</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Certificates Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">All Certificates ({filteredCertificates.length})</h3>
              <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">View All</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading certificates...</p>
              </div>
            ) : filteredCertificates.length === 0 ? (
              <div className="p-12 text-center">
                <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">No certificates found</p>
                <p className="text-sm text-gray-500">Generate your first certificate to see it here!</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Certificate ID</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Student</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Course</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Grade</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCertificates.slice(0, 10).map((cert) => (
                    <tr key={cert.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-blue-600">{cert.certificateNumber}</td>
                      <td className="px-6 py-4 text-gray-800 font-medium">{cert.studentName}</td>
                      <td className="px-6 py-4 text-gray-600">{cert.courseName}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 rounded-full text-sm font-bold">
                          {cert.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{cert.issueDate}</td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => navigate('/verify')}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm">
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchReports;
