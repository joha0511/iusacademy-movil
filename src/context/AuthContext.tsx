// src/context/AuthContext.tsx
import React, { createContext, useContext, useState } from 'react';
import type { User, UserRole } from '../types';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      // --- USUARIOS HARDCODEADOS MIENTRAS NO HAY BACKEND ---
      // admin  -> user: eri05   pass: 1234
      // docente-> user: cris05  pass: 1234
      // estudiante -> user: joha05 pass: 1234

      let role: UserRole | null = null;
      let nombre = '';

      if (username === 'eri05' && password === '1234') {
        role = 'admin';
        nombre = 'Erika (Admin)';
      } else if (username === 'cris05' && password === '1234') {
        role = 'docente';
        nombre = 'Cristian (Docente)';
      } else if (username === 'joha05' && password === '1234') {
        role = 'estudiante';
        nombre = 'Johanna (Estudiante)';
      }

      if (!role) {
        // credenciales inválidas
        throw new Error('Usuario o contraseña incorrectos');
      }

      const fakeUser: User = {
        id: '1',
        nombre,
        email: `${username}@iusacademy.test`, // solo de relleno
        role,
      };

      setUser(fakeUser);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
