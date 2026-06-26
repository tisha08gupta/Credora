import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginScreen from './screens/LoginScreen';
import Dashboard from './screens/Dashboard';
import StudentRegistration from './screens/StudentRegistration';
import Settings from './screens/Settings';
import CertificateGeneration from './screens/CertificateGeneration';
import CertificateVerification from './screens/CertificateVerification';
import SearchReports from './screens/SearchReports';
import StudentLogin from './screens/StudentLogin';
import StudentPortal from './screens/StudentPortal';
import PublicHome from './screens/PublicHome';
import InstituteSignUp from './screens/InstituteSignUpEnhanced';
import StudentSignUp from './screens/StudentSignUp';
import VerificationCodeManagement from './screens/VerificationCodeManagement';
import InstituteApproval from './screens/InstituteApproval';
// Removed: CourseManagement (not needed)
// import CertificateTemplate from './screens/CertificateTemplate';
// import BackupRestore from './screens/BackupRestore';
// import UserManagement from './screens/UserManagement';
// import AuditLogs from './screens/AuditLogs';
// import CertificatePrint from './screens/CertificatePrint';
// import HelpSupport from './screens/HelpSupport';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicHome />} />
        <Route path="/verify" element={<CertificateVerification />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/institute-signup" element={<InstituteSignUp />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-signup" element={<StudentSignUp />} />
        
        {/* Institute/Admin Routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<StudentRegistration />} />
        <Route path="/generate" element={<CertificateGeneration />} />
        <Route path="/reports" element={<SearchReports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/verification-codes" element={<VerificationCodeManagement />} />
        <Route path="/institute-approvals" element={<InstituteApproval />} />
        
        {/* Student Routes */}
        <Route path="/student-portal" element={<StudentPortal />} />
        
        {/* Removed: Courses & Templates (not needed) */}
        {/* Future Routes */}
        {/* <Route path="/backup" element={<BackupRestore />} /> */}
        {/* <Route path="/users" element={<UserManagement />} /> */}
        {/* <Route path="/logs" element={<AuditLogs />} /> */}
        {/* <Route path="/print" element={<CertificatePrint />} /> */}
        {/* <Route path="/help" element={<HelpSupport />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
