// src/screens/estudiante/Simulador.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { palette, spacing, radius } from '../../theme/theme';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

export default function Simulador({ onBack }: { onBack?: () => void }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <>
      <View style={styles.container}>
        {/* Header con título y botón de menú a la derecha */}
        <View style={styles.headerRow}>
          {/* placeholder izquierda para centrar el título */}
          <View style={{ width: 42 }} />
          <Text style={styles.headerTitle}>Simulador</Text>

          {/* botón menú derecha */}
          <Pressable
            style={styles.menuButton}
            onPress={() => setShowMenu(true)}
          >
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
          </Pressable>
        </View>

        {/* Contenido principal */}
        <Text style={styles.subtitle}>
          Accede a tus simulaciones y resultados.
        </Text>

        {onBack && (
          <Pressable style={styles.btn} onPress={onBack}>
            <Text style={styles.btnText}>Volver</Text>
          </Pressable>
        )}
      </View>

      {/* Menú lateral del estudiante */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👈 espacio para la cámara, igual que Home/Calendario/Manual
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.text,
  },

  // botón menú (hamburger)
  menuButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 2,
    borderRadius: 2,
  },

  subtitle: {
    color: palette.subtext,
    marginTop: spacing(1),
    fontSize: 14,
  },

  btn: {
    marginTop: spacing(3),
    backgroundColor: palette.primary,
    borderRadius: radius.lg,
    padding: spacing(1.5),
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '800' },
});
