// src/screens/auth/Welcome.tsx
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { palette, spacing } from '../../theme/theme';
import { PrimaryButton } from '../../components/Button';
import BlobHeader from '../../components/BlobHeader';
import type { AuthStackParamList } from '../../types';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Welcome'>;

export default function Welcome() {
  const navigation = useNavigation<Nav>();

  const goLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      {/* Figuras decorativas arriba */}
      <BlobHeader height={220} mainColor={palette.black} accentColor={palette.primary} />

      {/* Contenido central */}
      <View style={styles.headerArea}>
        <Image
          source={require('../../assets/iusacademy.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
        {/* Si quieres texto debajo del logo, puedes descomentar: */}
        {/* 
        <Text style={styles.title}>IUSAcademy</Text>
        <Text style={styles.subtitle}>
          Simulador jurídico y gestor académico para estudiantes de Derecho.
        </Text>
        */}
      </View>

      {/* Botón CTA */}
      <View style={styles.ctaArea}>
        <PrimaryButton label="Iniciar sesión" onPress={goLogin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: palette.bg,
  },
  headerArea: {
    alignItems: 'center',
    gap: spacing(1.5),
    marginTop: 240, // se baja el contenido para que no se solape con los blobs
    paddingHorizontal: spacing(3),
  },
  logoImage: { 
    width: 400, 
    height: 400,
  },
  title: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: palette.text, 
    marginTop: spacing(1),
  },
  subtitle: { 
    fontSize: 14, 
    color: palette.subtext, 
    textAlign: 'center',
  },
  ctaArea: {
    marginTop: 'auto',
    paddingHorizontal: spacing(3),
    marginBottom: spacing(5),
    gap: spacing(2),
  },
});
