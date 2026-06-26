import React from 'react'

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-lg text-gray-600">
            College Career Readiness Analytics
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Total Students</h3>
            <div className="text-3xl font-bold text-primary-600">142</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">Avg Readiness Score</h3>
            <div className="text-3xl font-bold text-primary-600">68</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">High Risk Students</h3>
            <div className="text-3xl font-bold text-red-600">23</div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">College Analytics Overview</h2>
          <p className="text-gray-600">
            Your admin dashboard is being set up. Soon you'll see comprehensive analytics about
            student job readiness, skill gaps, and placement metrics here.
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard