import { useEffect } from 'react';
import AppRouter from './router/AppRouter';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  useEffect(() => {
    // Testing helper: Reset all verification data
    window.resetVerification = () => {
      localStorage.removeItem('verificationRequests');
      window.location.reload();
      console.log('✨ Verification data cleared. Page reloaded.');
    };

    // Helper to set user as admin for testing
    window.setAdminRole = () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        user.role = 'admin';
        localStorage.setItem('user', JSON.stringify(user));
        window.location.reload();
        console.log('✨ User set as admin. Page reloaded.');
      } else {
        console.error('No user found. Please login first.');
      }
    };

    // Helper to simulate verification approval
    window.simulateVerificationApproval = (email) => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user.email === email) {
        user.verificationStatus = 'verified';
        localStorage.setItem('user', JSON.stringify(user));
        window.location.reload();
        console.log(`✨ Verification approved for ${email}. Page reloaded.`);
      } else {
        console.error('User email does not match or user not found.');
      }
    };

    console.log('🧪 Testing helpers loaded:');
    console.log('  - window.resetVerification(): Clear all verification data');
    console.log('  - window.setAdminRole(): Set user as admin');
    console.log('  - window.simulateVerificationApproval(email): Approve verification for email');
  }, []);

  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
