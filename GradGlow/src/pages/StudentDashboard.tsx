import React from 'react'

const StudentDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="mt-2 text-lg text-gray-600">
            Welcome to your career readiness dashboard
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Job Readiness Score</h3>
            <div className="text-3xl font-bold text-primary-600">75/100</div>
            <p className="text-sm text-gray-500 mt-1">Low Risk</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Skills Analyzed</h3>
            <div className="text-3xl font-bold text-primary-600">12</div>
            <p className="text-sm text-gray-500 mt-1">Technical Skills</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Recommendations</h3>
            <div className="text-3xl font-bold text-primary-600">3</div>
            <p className="text-sm text-gray-500 mt-1">Learning Paths</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Your Progress Overview</h2>
          <p className="text-gray-600">
            Your dashboard is being set up. Soon you'll see detailed analytics about your job readiness,
            skill gaps, and personalized career recommendations here.
          </p>
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard