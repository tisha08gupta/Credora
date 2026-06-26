import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Database,
  Palette,
  Globe,
  Mail,
  Save,
} from 'lucide-react';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [selectedTheme, setSelectedTheme] = useState(() => {
    return localStorage.getItem('theme') || 'Light';
  });
  const [selectedColor, setSelectedColor] = useState('bg-blue-600');
  const [compactMode, setCompactMode] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Apply theme on mount and when it changes
  useEffect(() => {
    applyTheme(selectedTheme);
  }, [selectedTheme]);

  const applyTheme = (theme: string) => {
    const root = document.documentElement;
    
    if (theme === 'Dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#1a1a1a';
    } else if (theme === 'Light') {
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#f9fafb';
    } else if (theme === 'System') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isDark) {
        root.classList.add('dark');
        document.body.style.backgroundColor = '#1a1a1a';
      } else {
        root.classList.remove('dark');
        document.body.style.backgroundColor = '#f9fafb';
      }
    }
  };

  const handleThemeChange = (theme: string) => {
    setSelectedTheme(theme);
    localStorage.setItem('theme', theme);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('theme', selectedTheme);
    localStorage.setItem('accentColor', selectedColor);
    localStorage.setItem('compactMode', compactMode.toString());
    setSaveMessage('✅ Appearance preferences saved successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'system', label: 'System', icon: Database },
  ];

  return (
    <div className={`min-h-screen p-8 transition-colors duration-300 ${
      selectedTheme === 'Dark' 
        ? 'bg-gradient-to-br from-gray-900 to-gray-800' 
        : 'bg-gradient-to-br from-gray-50 to-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className={`font-medium mb-4 flex items-center gap-2 transition-colors ${
              selectedTheme === 'Dark' 
                ? 'text-blue-400 hover:text-blue-300' 
                : 'text-blue-600 hover:text-blue-700'
            }`}
          >
            ← Back to Dashboard
          </button>
          <h1 className={`text-4xl font-bold mb-2 ${
            selectedTheme === 'Dark' ? 'text-white' : 'text-gray-800'
          }`}>Settings</h1>
          <p className={selectedTheme === 'Dark' ? 'text-gray-400' : 'text-gray-600'}>
            Manage your application preferences and configurations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className={`rounded-2xl shadow-lg p-4 ${
              selectedTheme === 'Dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                        : selectedTheme === 'Dark'
                        ? 'text-gray-300 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className={`rounded-2xl shadow-lg p-8 ${
              selectedTheme === 'Dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Settings</h2>

                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                      A
                    </div>
                    <div>
                      <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                        Change Avatar
                      </button>
                      <p className="text-sm text-gray-500 mt-2">JPG, PNG or GIF (Max 800KB)</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        defaultValue="Admin User"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        defaultValue="admin@credora.com"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        defaultValue="+1 234 567 8900"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Department
                      </label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>Administration</option>
                        <option>Academic</option>
                        <option>Support</option>
                      </select>
                    </div>
                  </div>

                  <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg">
                    <Save className="w-5 h-5" />
                    Save Changes
                  </button>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Notification Preferences</h2>

                  {['Email Notifications', 'Push Notifications', 'SMS Alerts', 'Desktop Notifications'].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <span className="font-medium text-gray-800">{item}</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked={index < 2} />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Security Settings</h2>

                  <div className="p-6 bg-blue-50 border border-blue-200 rounded-xl">
                    <h3 className="font-semibold text-blue-900 mb-2">Two-Factor Authentication</h3>
                    <p className="text-sm text-blue-700 mb-4">Add an extra layer of security to your account</p>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                      Enable 2FA
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg">
                    <Save className="w-5 h-5" />
                    Update Password
                  </button>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <h2 className={`text-2xl font-bold mb-6 ${
                    selectedTheme === 'Dark' ? 'text-white' : 'text-gray-800'
                  }`}>Appearance Settings</h2>

                  {saveMessage && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 animate-fade-in">
                      <Save className="w-5 h-5 text-green-600" />
                      <p className="text-green-700 font-medium">{saveMessage}</p>
                    </div>
                  )}

                  <div>
                    <label className={`block text-sm font-semibold mb-4 ${
                      selectedTheme === 'Dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Theme
                    </label>
                    <div className="grid grid-cols-3 gap-4">
                      {['Light', 'Dark', 'System'].map((theme) => (
                        <div 
                          key={theme} 
                          onClick={() => handleThemeChange(theme)}
                          className={`p-4 border-2 rounded-xl cursor-pointer transition-all transform hover:scale-105 ${
                            selectedTheme === theme 
                              ? 'border-blue-500 bg-blue-50 shadow-lg' 
                              : selectedTheme === 'Dark'
                              ? 'border-gray-600 hover:border-blue-400 bg-gray-700 hover:bg-gray-600'
                              : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className={`w-full h-20 rounded-lg mb-3 ${
                            theme === 'Light' ? 'bg-white border-2 border-gray-200 shadow-inner' :
                            theme === 'Dark' ? 'bg-gray-900 shadow-lg' : 'bg-gradient-to-br from-white to-gray-900'
                          }`}></div>
                          <p className={`text-center font-medium ${
                            selectedTheme === 'Dark' ? 'text-white' : 'text-gray-800'
                          }`}>{theme}</p>
                          {selectedTheme === theme && (
                            <p className="text-center text-xs text-blue-600 mt-1">✓ Active</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-semibold mb-4 ${
                      selectedTheme === 'Dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Accent Color
                    </label>
                    <div className="flex gap-3 flex-wrap">
                      {[
                        { color: 'bg-blue-600', name: 'Blue' },
                        { color: 'bg-purple-600', name: 'Purple' },
                        { color: 'bg-green-600', name: 'Green' },
                        { color: 'bg-orange-600', name: 'Orange' },
                        { color: 'bg-red-600', name: 'Red' },
                        { color: 'bg-pink-600', name: 'Pink' },
                      ].map((item, i) => (
                        <button 
                          key={i} 
                          onClick={() => setSelectedColor(item.color)}
                          className={`relative group`}
                        >
                          <div className={`w-14 h-14 ${item.color} rounded-full hover:scale-110 transition-transform ${
                            selectedColor === item.color ? 'ring-4 ring-offset-2 ring-blue-300 scale-110' : ''
                          }`}>
                            {selectedColor === item.color && (
                              <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-xl">✓</div>
                            )}
                          </div>
                          <p className={`text-xs text-center mt-1 group-hover:text-gray-900 ${
                            selectedTheme === 'Dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>{item.name}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={`flex items-center justify-between p-4 rounded-xl transition-colors ${
                    selectedTheme === 'Dark' 
                      ? 'bg-gray-700 hover:bg-gray-600' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}>
                    <div>
                      <p className={`font-medium ${
                        selectedTheme === 'Dark' ? 'text-white' : 'text-gray-800'
                      }`}>Compact Mode</p>
                      <p className={selectedTheme === 'Dark' ? 'text-gray-400 text-sm' : 'text-sm text-gray-600'}>
                        Reduce spacing and element sizes
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={compactMode}
                        onChange={(e) => setCompactMode(e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <button 
                    onClick={handleSavePreferences}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]">
                    <Save className="w-5 h-5" />
                    Save Preferences
                  </button>
                </div>
              )}

              {activeTab === 'system' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">System Settings</h2>

                  <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                    <h3 className="font-semibold text-blue-900 mb-2">Offline Data Storage</h3>
                    <p className="text-sm text-blue-700 mb-4">All data is stored locally using IndexedDB</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                            localStorage.clear();
                            indexedDB.deleteDatabase('credora-db');
                            alert('All data cleared successfully!');
                          }
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                        Clear All Data
                      </button>
                      <button 
                        onClick={() => alert('Backup functionality would download all data as JSON')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                        Backup Data
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="font-medium text-gray-800">Auto-Save</p>
                        <p className="text-sm text-gray-600">Automatically save changes</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="font-medium text-gray-800">Certificate Watermark</p>
                        <p className="text-sm text-gray-600">Add Credora watermark to certificates</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-xl">
                    <h3 className="font-semibold text-gray-800 mb-4">System Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Version:</span>
                        <span className="font-mono font-medium">1.0.0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Database:</span>
                        <span className="font-mono font-medium">IndexedDB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Storage Mode:</span>
                        <span className="font-mono font-medium">Offline</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Sync:</span>
                        <span className="font-mono font-medium">Never (Offline Only)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
