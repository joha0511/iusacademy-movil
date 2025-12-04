// src/navigation/RootNavigator.tsx

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';

// Auth
import Welcome from '../screens/auth/Welcome';
import Login from '../screens/auth/Login';

// Navigators por rol (OJO: SON EXPORTS NOMBRADOS)
import { EstudianteNavigator } from './estudiante/EstudianteNavigator';
import { DocenteNavigator } from './docente/DocenteNavigator';
import { AdminNavigator } from './admin/AdminNavigator';

// relajamos el tipo para evitar el bug del "id"
const Stack = createNativeStackNavigator() as any;

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="Login" component={Login} />
      </Stack.Navigator>
    );
  }

  switch (user.role) {
    case 'estudiante':
      return <EstudianteNavigator />;

    case 'docente':
      return <DocenteNavigator />;

    case 'admin':
    default:
      return <AdminNavigator />;
  }
}
