import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await authApi.me();
      const profile = res.data?.data;
      setUser(profile || null);
      return profile;
    } catch {
      localStorage.removeItem('token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('smartlib:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('smartlib:unauthorized', handleUnauthorized);
  }, [refreshProfile]);

  const applyAuthSession = useCallback((authData) => {
    if (!authData?.token) return;
    localStorage.setItem('token', authData.token);
    setUser({
      id: authData.userId,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
      active: true,
    });
  }, []);

  const login = useCallback(
    async (credentials) => {
      const res = await authApi.login(credentials);
      const data = res.data?.data;
      applyAuthSession(data);
      return data;
    },
    [applyAuthSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authApi.register(payload);
      const data = res.data?.data;
      applyAuthSession(data);
      return data;
    },
    [applyAuthSession]
  );

  const updateProfile = useCallback(async (payload) => {
    const res = await authApi.updateProfile(payload);
    const profile = res.data?.data;
    if (profile) {
      setUser(profile);
    }
    return profile;
  }, []);

  const isReader = user?.role === 'READER';
  const isLibrarian = user?.role === 'LIBRARIAN';
  const isAdmin = user?.role === 'ADMIN';
  const isStaff = isAdmin || isLibrarian;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isReader,
        isLibrarian,
        isAdmin,
        isStaff,
        login,
        register,
        logout,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
