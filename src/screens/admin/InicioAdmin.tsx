// src/screens/admin/InicioAdmin.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { palette, spacing, radius } from '../../theme/theme';
import AdminMenu from '../../navigation/admin/AdminMenu';

export default function InicioAdmin() {
  const [showMenu, setShowMenu] = useState(false);

  // Datos mock — luego los conectarás al backend
  const totalEstudiantes = 96;
  const materias = [
    { nombre: 'Derecho Procesal Civil', key: 'procesal', count: 34 },
    { nombre: 'Derecho Digital Penal', key: 'digitalPenal', count: 28 },
    { nombre: 'Derecho Corporativo Digital', key: 'corporativo', count: 34 },
  ];

  const totalGrupos = 6;
  const totalDocentes = 4;

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(4) }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Panel administrador</Text>
            <Text style={styles.subtitle}>Resumen general de IusAcademy</Text>
          </View>

          <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.hamburger}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* CARD RESUMEN GENERAL */}
        <View style={styles.cardMain}>
          <Text style={styles.cardTitle}>Estudiantes registrados</Text>
          <Text style={styles.bigNumber}>{totalEstudiantes}</Text>
          <Text style={styles.cardHint}>
            Distribuidos en materias de derecho civil y digital.
          </Text>

          <View style={styles.pillRow}>
            <View style={styles.pill}>
              <Text style={styles.pillLabel}>Grupos</Text>
              <Text style={styles.pillValue}>{totalGrupos}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillLabel}>Docentes</Text>
              <Text style={styles.pillValue}>{totalDocentes}</Text>
            </View>
          </View>
        </View>

        {/* CARD POR MATERIA */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="school-outline"
                size={18}
                color={palette.primaryDark}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Estudiantes por materia</Text>
              <Text style={styles.cardSubtitle}>
                Distribución en las tres materias principales.
              </Text>
            </View>
          </View>

          {materias.map((m) => {
            const porcentaje = Math.round(
              (m.count / totalEstudiantes) * 100
            );

            return (
              <View key={m.key} style={styles.materiaRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.materiaNombre}>{m.nombre}</Text>
                  <Text style={styles.materiaCount}>
                    {m.count} estudiantes · {porcentaje}%
                  </Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${porcentaje}%` },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* CARD EXTRA: CONTROL RÁPIDO */}
        <View style={styles.cardSmallRow}>
          <View style={[styles.smallCard, { backgroundColor: '#FFF3E9' }]}>
            <Text style={styles.smallLabel}>Aulas activas</Text>
            <Text style={styles.smallValue}>{totalGrupos}</Text>
            <Text style={styles.smallHint}>Secciones en uso este semestre</Text>
          </View>

          <View style={[styles.smallCard, { backgroundColor: '#F4F0FF' }]}>
            <Text style={styles.smallLabel}>Docentes</Text>
            <Text style={styles.smallValue}>{totalDocentes}</Text>
            <Text style={styles.smallHint}>
              Usuarios con rol docente registrados
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Menú lateral Admin */}
      <AdminMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👉 para que no choque con la hora
  },

  /* HEADER */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },
  hello: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
  },
  subtitle: {
    fontSize: 12,
    color: palette.subtext,
    marginTop: 2,
  },
  hamburger: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
    paddingVertical: spacing(1),
  },
  line: {
    width: 20,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 2,
    borderRadius: 2,
  },

  /* CARD PRINCIPAL */
  cardMain: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(3),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
    marginBottom: spacing(2),
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
  },
  bigNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: palette.primaryDark,
    marginTop: spacing(1),
  },
  cardHint: {
    fontSize: 13,
    color: palette.subtext,
    marginTop: 4,
  },
  pillRow: {
    flexDirection: 'row',
    gap: spacing(1),
    marginTop: spacing(2),
  },
  pill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#FFF7EF',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  pillLabel: {
    fontSize: 11,
    color: palette.subtext,
  },
  pillValue: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginTop: 2,
  },

  /* CARD MATERIAS */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(2),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing(1.5),
    gap: spacing(1.5),
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF3E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  cardSubtitle: {
    fontSize: 12,
    color: palette.subtext,
  },

  materiaRow: {
    paddingVertical: spacing(1),
  },
  materiaNombre: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.text,
  },
  materiaCount: {
    fontSize: 12,
    color: palette.subtext,
    marginTop: 2,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#FFE4D3',
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: palette.primary,
    borderRadius: 999,
  },

  /* CARDS PEQUEÑAS */
  cardSmallRow: {
    flexDirection: 'row',
    gap: spacing(1.5),
  },
  smallCard: {
    flex: 1,
    borderRadius: radius.xl,
    padding: spacing(2),
  },
  smallLabel: {
    fontSize: 12,
    color: palette.subtext,
  },
  smallValue: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.text,
    marginTop: 4,
  },
  smallHint: {
    fontSize: 11,
    color: palette.subtext,
    marginTop: 4,
  },
});
