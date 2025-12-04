// src/navigation/docente/DocenteNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import InicioDocente from '../../screens/docente/InicioDocente';
import CasosDocente from '../../screens/docente/CasosDocente';
import CalificarTarea from '../../screens/docente/CalificarTarea';
import TareasDocente from '../../screens/docente/TareasDocente';
import PerfilDocente from '../../screens/docente/PerfilDocente';

const Stack = createNativeStackNavigator() as any;

export function DocenteNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="InicioDocente" component={InicioDocente} />
      <Stack.Screen name="CasosDocente" component={CasosDocente} />
      <Stack.Screen name="TareasDocente" component={TareasDocente} />
      <Stack.Screen name="CalificarTarea" component={CalificarTarea} />
      <Stack.Screen name="PerfilDocente" component={PerfilDocente} />
    </Stack.Navigator>
  );
}
