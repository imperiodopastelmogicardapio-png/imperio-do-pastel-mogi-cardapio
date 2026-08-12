import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Store } from '../types';
import { apiFetch } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  currentStore: Store | null;
  stores: Store[];
  loading: boolean;
  login: (email: string, passwordAttempt: string) => Promise<void>;
  logout: () => void;
  setStore: (store: Store) => void;
  refreshStores: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('pastelaria_token'));
  const [stores, setStores] = useState<Store[]>([]);
  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchStores = async () => {
    try {
      const data = await apiFetch<Store[]>('/stores');
      setStores(data);
      if (data.length > 0 && !currentStore) {
        setCurrentStore(data[0]);
      }
    } catch (err) {
      console.error('Erro ao carregar lojas:', err);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await fetchStores();

      if (token) {
        try {
          const res = await apiFetch<{ user: User }>('/auth/me');
          setUser(res.user);
        } catch (err) {
          console.error('Sessão expirada:', err);
          logout();
        }
      } else {
        // Auto-login as default Admin for seamless trial/demo experience
        try {
          const res = await apiFetch<{ user: User; token: string }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: 'admin@pastelariapro.com.br', password: 'admin_password_change_me' }),
          });
          setUser(res.user);
          setToken(res.token);
          localStorage.setItem('pastelaria_token', res.token);
        } catch (e) {
          // fallback
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, passwordAttempt: string) => {
    const res = await apiFetch<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: passwordAttempt }),
    });

    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('pastelaria_token', res.token);

    if (stores.length > 0) {
      const uStore = stores.find((s) => s.id === res.user.storeId) || stores[0];
      setCurrentStore(uStore);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('pastelaria_token');
  };

  const setStore = (store: Store) => {
    setCurrentStore(store);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        currentStore,
        stores,
        loading,
        login,
        logout,
        setStore,
        refreshStores: fetchStores,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
