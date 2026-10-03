// client/src/pages/profile/ProfileContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface ProfileContextType {
  facultyId?: string;
  isSuperAdminView: boolean;
  profile: any;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  getApiUrl: (endpoint: string) => string;
}

const ProfileContext = createContext<ProfileContextType>({
  facultyId: undefined,
  isSuperAdminView: false,
  profile: null,
  loading: false,
  error: null,
  refreshProfile: async () => {},
  getApiUrl: (endpoint: string) => endpoint,
});

export const ProfileProvider: React.FC<{
  facultyId?: string;
  children: React.ReactNode;
}> = ({ facultyId, children }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdminView = Boolean(
    facultyId && (user?.role === 'SUPERADMIN' || user?.role === 'ADMIN')
  );

  const getApiUrl = useCallback(
    (endpoint: string) => {
      if (!facultyId) return endpoint;
      const separator = endpoint.includes('?') ? '&' : '?';
      return `${endpoint}${separator}facultyId=${encodeURIComponent(facultyId)}`;
    },
    [facultyId]
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError(err?.response?.data?.message || 'Failed to load faculty profile');
    } finally {
      setLoading(false);
    }
  }, [token, facultyId]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <ProfileContext.Provider
      value={{
        facultyId,
        isSuperAdminView,
        profile,
        loading,
        error,
        refreshProfile,
        getApiUrl,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
