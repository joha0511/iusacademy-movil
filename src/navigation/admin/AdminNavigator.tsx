// src/navigation/admin/AdminNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import InicioAdmin from '../../screens/admin/InicioAdmin';
import CrearUsuario from '../../screens/admin/CrearUsuario';
import PerfilAdmin from '../../screens/admin/PerfilAdmin';

const Stack = createNativeStackNavigator() as any;

export function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="InicioAdmin" component={InicioAdmin} />
      <Stack.Screen name="CrearUsuario" component={CrearUsuario} />
      <Stack.Screen name="PerfilAdmin" component={PerfilAdmin} />
    </Stack.Navigator>
  );
}
