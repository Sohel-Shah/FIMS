// client/src/pages/faculty/copo/CopoStudioWrapper.tsx
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
// @ts-ignore
import TeachFlow from './studio/App';
import './studio/index.css';
// @ts-ignore
import { ToastProvider } from './studio/context/ToastContext';
// @ts-ignore
import { AcademicYearProvider } from './studio/context/AcademicYearContext';

export default function CopoStudioWrapper() {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    // Automatically synchronize FIMS user session to CO-PO studio session
    if (token) {
      localStorage.setItem('app_token', token);
      localStorage.setItem('token', token);
      localStorage.setItem('isLoggedIn', 'true');
    }
    if (user) {
      const u = user as any;
      const studioUserData = {
        id: u.id || 'fims_user',
        name: u.name || (u.firstName ? `${u.firstName} ${u.lastName || ''}`.trim() : 'Faculty Member'),
        email: u.email || 'faculty@coeptech.ac.in',
        role: u.role === 'ADMIN' || u.role === 'SUPERADMIN' ? 'admin' : 'faculty',
        department: u.department || 'Mechanical Engineering'
      };
      localStorage.setItem('app_user_data', JSON.stringify(studioUserData));
    }
  }, [token, user]);

  return (
    <div style={{ width: '100%', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      <ToastProvider>
        <AcademicYearProvider token={token || undefined}>
          <TeachFlow />
        </AcademicYearProvider>
      </ToastProvider>
    </div>
  );
}
