import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Plus, Trash2, Copy, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { verificationCodeDB, VerificationCode } from '../database/db';

const VerificationCodeManagement: React.FC = () => {
  const navigate = useNavigate();
  const [codes, setCodes] = useState<VerificationCode[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCode, setNewCode] = useState({
    instituteName: '',
    expiryDays: 30,
  });
  const [generatedCode, setGeneratedCode] = useState('');
  const [copySuccess, setCopySuccess] = useState('');

  useEffect(() => {
    loadCodes();
  }, []);

  const loadCodes = async () => {
    const allCodes = await verificationCodeDB.getAll();
    // Sort: unused first, then by date
    allCodes.sort((a, b) => {
      if (a.isUsed === b.isUsed) {
        return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
      }
      return a.isUsed ? 1 : -1;
    });
    setCodes(allCodes);
  };

  const generateVerificationCode = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const instituteName = newCode.instituteName
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 10);
    return `CREDORA-${instituteName}-${random}`;
  };

  const handleGenerateCode = async () => {
    if (!newCode.instituteName.trim()) {
      alert('Please enter institution name');
      return;
    }

    const code = generateVerificationCode();
    setGeneratedCode(code);

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + newCode.expiryDays);

    const verCode: VerificationCode = {
      id: `VC-${Date.now()}`,
      code: code,
      instituteName: newCode.instituteName,
      isUsed: false,
      createdDate: new Date().toISOString().split('T')[0],
      expiryDate: expiryDate.toISOString().split('T')[0],
      createdByAdmin: localStorage.getItem('username') || 'admin',
    };

    await verificationCodeDB.add(verCode);
    await loadCodes();
    
    // Reset form
    setNewCode({ instituteName: '', expiryDays: 30 });
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopySuccess(code);
    setTimeout(() => setCopySuccess(''), 2000);
  };

  const handleDeleteCode = async (id: string) => {
    if (confirm('Are you sure you want to delete this verification code?')) {
      await verificationCodeDB.delete(id);
      await loadCodes();
    }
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
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Verification Code Management</h1>
          <p className="text-gray-600">
            Generate and manage unique verification codes for institute registration
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generate Code Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-50 rounded-xl">
                  <Plus className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Generate Code</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Institution Name *
                  </label>
                  <input
                    type="text"
                    value={newCode.instituteName}
                    onChange={(e) => setNewCode({ ...newCode, instituteName: e.target.value })}
                    placeholder="Harvard University"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Valid For (Days)
                  </label>
                  <input
                    type="number"
                    value={newCode.expiryDays}
                    onChange={(e) => setNewCode({ ...newCode, expiryDays: parseInt(e.target.value) })}
                    min="1"
                    max="365"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <button
                  onClick={handleGenerateCode}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg font-semibold"
                >
                  <Shield className="w-5 h-5" />
                  Generate Code
                </button>
              </div>

              {/* Generated Code Display */}
              {generatedCode && (
                <div className="mt-6 p-4 bg-green-50 border-2 border-green-300 rounded-xl">
                  <p className="text-sm font-semibold text-green-900 mb-2">✅ Code Generated!</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-white px-3 py-2 rounded border border-green-300 text-sm font-mono text-green-600 break-all">
                      {generatedCode}
                    </code>
                    <button
                      onClick={() => handleCopyCode(generatedCode)}
                      className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                      {copySuccess === generatedCode ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-green-700 mt-2">
                    Share this code with {newCode.instituteName}
                  </p>
                </div>
              )}

              {/* Info Box */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-800">
                  <strong>ℹ️ Note:</strong> Each code can only be used once. After an institution registers, the code becomes invalid.
                </p>
              </div>
            </div>
          </div>

          {/* Codes List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">All Verification Codes</h2>
                <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                  {codes.filter(c => !c.isUsed).length} Available
                </span>
              </div>

              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {codes.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No verification codes generated yet</p>
                  </div>
                ) : (
                  codes.map((code) => (
                    <div
                      key={code.id}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        code.isUsed
                          ? 'bg-gray-50 border-gray-200'
                          : 'bg-purple-50 border-purple-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-bold text-gray-800">{code.instituteName}</h3>
                            {code.isUsed ? (
                              <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs font-semibold">
                                USED
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs font-semibold">
                                AVAILABLE
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <code className={`flex-1 px-3 py-2 rounded border font-mono text-sm ${
                              code.isUsed
                                ? 'bg-gray-100 border-gray-200 text-gray-500'
                                : 'bg-white border-purple-300 text-purple-600'
                            }`}>
                              {code.code}
                            </code>
                            {!code.isUsed && (
                              <button
                                onClick={() => handleCopyCode(code.code)}
                                className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                              >
                                {copySuccess === code.code ? (
                                  <CheckCircle className="w-4 h-4" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span>Created: {code.createdDate}</span>
                            {code.expiryDate && <span>Expires: {code.expiryDate}</span>}
                            {code.isUsed && code.usedBy && <span>Used by: {code.usedBy}</span>}
                          </div>
                        </div>

                        {!code.isUsed && (
                          <button
                            onClick={() => handleDeleteCode(code.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationCodeManagement;
