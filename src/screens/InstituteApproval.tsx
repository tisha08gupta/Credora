import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle, XCircle, Clock, Eye, Download, FileText, User, Mail, Phone, MapPin, Shield, AlertCircle, ArrowLeft } from 'lucide-react';
import { instituteDB, Institute } from '../database/db';

const InstituteApproval: React.FC = () => {
  const navigate = useNavigate();
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    loadInstitutes();
  }, []);

  const loadInstitutes = async () => {
    setLoading(true);
    try {
      const allInstitutes = await instituteDB.getAll();
      setInstitutes(allInstitutes);
    } catch (error) {
      console.error('Error loading institutes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (institute: Institute) => {
    try {
      await instituteDB.update(institute.id, {
        approvalStatus: 'approved',
        isVerified: true,
        approvedBy: 'admin',
        approvalDate: new Date().toISOString().split('T')[0],
      });
      
      alert(`✅ ${institute.name} has been approved!\n\nThe institute can now login and start issuing certificates.`);
      loadInstitutes();
      setSelectedInstitute(null);
    } catch (error) {
      console.error('Error approving institute:', error);
      alert('Failed to approve institute. Please try again.');
    }
  };

  const handleReject = async () => {
    if (!selectedInstitute || !rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      await instituteDB.update(selectedInstitute.id, {
        approvalStatus: 'rejected',
        isVerified: false,
        approvedBy: 'admin',
        approvalDate: new Date().toISOString().split('T')[0],
        rejectionReason: rejectionReason,
      });
      
      alert(`❌ ${selectedInstitute.name} has been rejected.\n\nReason: ${rejectionReason}`);
      loadInstitutes();
      setSelectedInstitute(null);
      setShowRejectModal(false);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting institute:', error);
      alert('Failed to reject institute. Please try again.');
    }
  };

  const filteredInstitutes = institutes.filter(inst => {
    if (filter === 'all') return true;
    return inst.approvalStatus === filter;
  });

  const stats = {
    total: institutes.length,
    pending: institutes.filter(i => i.approvalStatus === 'pending').length,
    approved: institutes.filter(i => i.approvalStatus === 'approved').length,
    rejected: institutes.filter(i => i.approvalStatus === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold text-gray-800">Institute Approvals</h1>
              <p className="text-gray-600 mt-1">Review and verify institute registration applications</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600">Total Applications</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <Building2 className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600">Pending Review</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.pending}</p>
              </div>
              <Clock className="w-12 h-12 text-orange-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600">Approved</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.approved}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600">Rejected</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.rejected}</p>
              </div>
              <XCircle className="w-12 h-12 text-red-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-2 mb-6 inline-flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Applications List */}
        <div className="grid grid-cols-1 gap-6">
          {loading ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading applications...</p>
            </div>
          ) : filteredInstitutes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No {filter !== 'all' ? filter : ''} applications found</p>
            </div>
          ) : (
            filteredInstitutes.map((institute) => (
              <div key={institute.id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-6 border-2 border-gray-100">
                <div className="flex items-start justify-between gap-6">
                  {/* Institute Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800">{institute.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold uppercase">
                            {institute.type}
                          </span>
                          <span className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase ${
                            institute.approvalStatus === 'pending' ? 'bg-orange-100 text-orange-700' :
                            institute.approvalStatus === 'approved' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {institute.approvalStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span>{institute.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{institute.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText className="w-4 h-4" />
                        <span>Reg: {institute.registrationNumber}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>{institute.authorizedPersonName}</span>
                      </div>
                      <div className="flex items-start gap-2 text-gray-600 md:col-span-2">
                        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{institute.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Submitted: {institute.submittedDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => setSelectedInstitute(institute)}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                    
                    {institute.approvalStatus === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(institute)}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2 whitespace-nowrap"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            setSelectedInstitute(institute);
                            setShowRejectModal(true);
                          }}
                          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2 whitespace-nowrap"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Details Modal */}
      {selectedInstitute && !showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50" onClick={() => setSelectedInstitute(null)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-800">{selectedInstitute.name}</h2>
                <p className="text-gray-600 mt-1">Complete Application Details</p>
              </div>
              <button
                onClick={() => setSelectedInstitute(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Institution Name</p>
                    <p className="text-gray-800">{selectedInstitute.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Type</p>
                    <p className="text-gray-800 capitalize">{selectedInstitute.type}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Email</p>
                    <p className="text-gray-800">{selectedInstitute.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Phone</p>
                    <p className="text-gray-800">{selectedInstitute.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600 font-semibold mb-1">Address</p>
                    <p className="text-gray-800">{selectedInstitute.address}</p>
                  </div>
                  {selectedInstitute.website && (
                    <div className="col-span-2">
                      <p className="text-gray-600 font-semibold mb-1">Website</p>
                      <a href={selectedInstitute.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {selectedInstitute.website}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Registration Details */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Registration Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Registration Number</p>
                    <p className="text-gray-800 font-mono">{selectedInstitute.registrationNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Authorized Person</p>
                    <p className="text-gray-800">{selectedInstitute.authorizedPersonName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Submitted Date</p>
                    <p className="text-gray-800">{selectedInstitute.submittedDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                      selectedInstitute.approvalStatus === 'pending' ? 'bg-orange-200 text-orange-800' :
                      selectedInstitute.approvalStatus === 'approved' ? 'bg-green-200 text-green-800' :
                      'bg-red-200 text-red-800'
                    }`}>
                      {selectedInstitute.approvalStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Uploaded Documents</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 font-semibold mb-2">Authorized Person ID Proof</p>
                    {selectedInstitute.authorizedPersonId ? (
                      <div className="relative group">
                        <img
                          src={selectedInstitute.authorizedPersonId}
                          alt="ID Proof"
                          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                        />
                        <a
                          href={selectedInstitute.authorizedPersonId}
                          download="id-proof"
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg"
                        >
                          <Download className="w-8 h-8 text-white" />
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-400">Not uploaded</p>
                    )}
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold mb-2">Address Proof Document</p>
                    {selectedInstitute.addressProof ? (
                      <div className="relative group">
                        <img
                          src={selectedInstitute.addressProof}
                          alt="Address Proof"
                          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                        />
                        <a
                          href={selectedInstitute.addressProof}
                          download="address-proof"
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg"
                        >
                          <Download className="w-8 h-8 text-white" />
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-400">Not uploaded</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Approval Actions */}
              {selectedInstitute.approvalStatus === 'pending' && (
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => {
                      handleApprove(selectedInstitute);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approve Application
                  </button>
                  <button
                    onClick={() => {
                      setShowRejectModal(true);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    Reject Application
                  </button>
                </div>
              )}

              {selectedInstitute.approvalStatus === 'rejected' && selectedInstitute.rejectionReason && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                  <p className="font-bold text-red-800 mb-2">Rejection Reason:</p>
                  <p className="text-red-700">{selectedInstitute.rejectionReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedInstitute && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50" onClick={() => setShowRejectModal(false)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-800">Reject Application</h3>
                <p className="text-gray-600 text-sm">{selectedInstitute.name}</p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Reason for Rejection *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a detailed reason for rejection..."
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
                className="flex-1 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstituteApproval;
