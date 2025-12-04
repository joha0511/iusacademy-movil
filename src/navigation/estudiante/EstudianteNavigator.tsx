// src/navigation/estudiante/EstudianteNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Home from '../../screens/estudiante/Home';
import Simulador from '../../screens/estudiante/Simulador';
import Calendario from '../../screens/estudiante/Calendario';
import Perfil from '../../screens/estudiante/Perfil';
import Manual from '../../screens/estudiante/Manual';
import Tramites from '../../screens/estudiante/Tramites';
import EditProfile from '../../screens/estudiante/EditProfile';

const Stack = createNativeStackNavigator() as any;

export function EstudianteNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Simulador" component={Simulador} />
      <Stack.Screen name="Calendario" component={Calendario} />
      <Stack.Screen name="Perfil" component={Perfil} />
      <Stack.Screen name="Manual" component={Manual} />
      <Stack.Screen name="Tramites" component={Tramites} />
      <Stack.Screen name="EditProfile" component={EditProfile} />
    </Stack.Navigator>
  );
}
