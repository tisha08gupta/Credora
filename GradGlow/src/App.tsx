import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import SkillGap from './pages/SkillGap'
import CareerRoadmap from './pages/CareerRoadmap'
import StudentAnalytics from './pages/StudentAnalytics'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/skill-gap" element={<SkillGap />} />
            <Route path="/student/roadmap" element={<CareerRoadmap />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/analytics" element={<StudentAnalytics />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App