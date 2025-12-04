// src/screens/docente/InicioDocente.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { palette, spacing, radius } from '../../theme/theme';
import DocenteMenu from '../../navigation/docente/DocenteMenu';

const BARS = [
  { label: 'Lun', value: 12 },
  { label: 'Mar', value: 18 },
  { label: 'Mié', value: 24 },
  { label: 'Jue', value: 16 },
  { label: 'Vie', value: 20 },
  { label: 'Sáb', value: 10 },
  { label: 'Dom', value: 8 },
];

const TASKS = [
  {
    title: 'Caso práctico — Contratos',
    subtitle: 'Subir rúbrica y comentarios antes del viernes',
  },
  {
    title: 'Ensayo — Derecho Constitucional',
    subtitle: 'Revisión de estructura y citación APA',
  },
  {
    title: 'Simulación — Juicio oral',
    subtitle: 'Revisar desempeño del grupo 3',
  },
  {
    title: 'Cuestionario — Teoría del delito',
    subtitle: 'Validar respuestas y retroalimentación',
  },
  {
    title: 'Informe — Proceso civil',
    subtitle: 'Verificar citas a normativa vigente',
  },
  {
    title: 'Rubrica — Simulador IUSAcademy',
    subtitle: 'Actualizar criterios de evaluación',
  },
];

export default function InicioDocente() {
  const [showMenu, setShowMenu] = useState(false);

  /** ----------- Barra activa ----------- **/
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  /** ----------- Ver más tareas ----------- **/
  const [visibleCount, setVisibleCount] = useState(2);
  const tasksToShow = TASKS.slice(0, visibleCount);
  const canShowMore = visibleCount < TASKS.length;
  const showMore = () =>
    setVisibleCount((prev) => Math.min(prev + 4, TASKS.length));

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(4) }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.topRow}>
          <View style={styles.leftHeader}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>CA</Text>
            </View>

            <View>
              <Text style={styles.hello}>Hola, Cristhian</Text>
              <Text style={styles.sub}>Panel docente</Text>
            </View>
          </View>

          <Pressable onPress={() => setShowMenu(true)} style={styles.hamburger}>
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* ============ CARD 1: ACTIVIDAD ============ */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Actividad (Tareas realizadas)</Text>
            <Text style={styles.cardHint}>
              {activeIndex === null
                ? 'Esta semana'
                : `${BARS[activeIndex].label}: ${BARS[activeIndex].value} tareas`}
            </Text>
          </View>

          {/* Barras */}
          <View style={styles.chart}>
            {BARS.map((b, i) => {
              const height = (b.value / 24) * 160;
              const isActive = activeIndex === i;

              return (
                <Pressable
                  key={b.label}
                  onPress={() => setActiveIndex(isActive ? null : i)}
                  style={styles.barWrap}
                >
                  <View
                    style={[
                      styles.bar,
                      {
                        height,
                        backgroundColor: isActive
                          ? palette.primaryDark
                          : palette.primary,
                        opacity: isActive ? 1 : 0.8,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.barLabel,
                      isActive && {
                        color: palette.primaryDark,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {b.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.baseLine} />

          <View style={styles.cardFooterRow}>
            <Text style={styles.footerStatLabel}>Promedio diario</Text>
            <Text style={styles.footerStatValue}>≈ 17 tareas</Text>
          </View>
        </View>

        {/* ============ CARD 2: SIMULACIONES ============ */}
        <View style={[styles.card, { marginTop: spacing(2) }]}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Simulaciones realizadas</Text>
            <Text style={styles.cardHint}>12 esta semana</Text>
          </View>

          <View style={styles.simRow}>
            {/* Donut */}
            <View style={styles.donutWrap}>
              <View style={styles.donutOuter}>
                <View style={styles.donutInner}>
                  <Text style={styles.donutBig}>12</Text>
                  <Text style={styles.donutSmall}>esta semana</Text>
                </View>
              </View>
            </View>

            {/* Texto */}
            <View style={styles.simTextBox}>
              <Text style={styles.simTitle}>Resumen</Text>
              <Text style={styles.simText}>
                Tus estudiantes han completado{' '}
                <Text style={styles.strong}>12 simulaciones</Text> en los últimos
                7 días. Buen ritmo de práctica. 💼⚖️
              </Text>

              <View style={styles.chipsRow}>
                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Promedio por estudiante</Text>
                  <Text style={styles.chipValue}>3.1</Text>
                </View>

                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Tasa de finalización</Text>
                  <Text style={styles.chipValue}>92%</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ============ CARD 3: TAREAS PENDIENTES ============ */}
        <View style={{ width: '100%', marginTop: spacing(2) }}>
          <View style={styles.listHeader}>
            <Text style={styles.titleSm}>Tareas pendientes</Text>

            {canShowMore && (
              <Pressable onPress={showMore}>
                <Text style={styles.seeMore}>Ver más</Text>
              </Pressable>
            )}
          </View>

          {tasksToShow.map((t, idx) => (
            <View key={idx} style={styles.taskRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.taskTitle}>{t.title}</Text>
                <Text style={styles.taskDesc}>{t.subtitle}</Text>
              </View>
              <Text style={styles.chev}>›</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Menú lateral */}
      <DocenteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5),
  },

  /* ===== HEADER ===== */
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing(2),
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFF6EF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F5D3C5',
  },
  avatarInitials: { fontWeight: '800', color: palette.primaryDark },
  hello: { fontSize: 18, fontWeight: '800', color: palette.text },
  sub: { color: palette.subtext, fontSize: 12 },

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
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  line: {
    width: 20,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 2,
    borderRadius: 2,
  },

  /* ===== TARJETAS ===== */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(3),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
    marginBottom: spacing(2),
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing(1),
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: palette.text },
  cardHint: { color: palette.primaryDark, fontWeight: '700' },

  /* ===== BARRAS ===== */
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 180,
    marginTop: spacing(1.5),
    paddingHorizontal: spacing(1),
  },
  barWrap: { alignItems: 'center', width: 36 },
  bar: {
    width: 26,
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  barLabel: { marginTop: spacing(0.75), fontSize: 12, color: palette.subtext },
  baseLine: { height: 2, backgroundColor: '#F3E1DA', marginTop: spacing(1) },

  cardFooterRow: {
    marginTop: spacing(1.5),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerStatLabel: { fontSize: 11, color: palette.subtext },
  footerStatValue: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.primaryDark,
  },

  /* ===== SIMULACIONES ===== */
  simRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    marginTop: spacing(2),
  },

  donutWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 10,
    borderColor: '#FFE3D3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 10,
    borderColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  donutBig: { fontSize: 22, fontWeight: '800', color: palette.text },
  donutSmall: { fontSize: 12, color: palette.subtext },

  simTextBox: { flex: 1 },
  simTitle: { fontSize: 14, fontWeight: '800', color: palette.text },
  simText: {
    fontSize: 13,
    color: palette.subtext,
    marginTop: 4,
    lineHeight: 18,
  },
  strong: { fontWeight: '800', color: palette.text },

  chipsRow: {
    flexDirection: 'row',
    marginTop: spacing(1.5),
    gap: spacing(1),
  },
  chip: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#FFF7EF',
  },
  chipLabel: { fontSize: 11, color: palette.subtext },
  chipValue: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.primaryDark,
    marginTop: 2,
  },

  /* ===== TAREAS ===== */
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing(1),
  },
  titleSm: { fontSize: 18, fontWeight: '800', color: palette.text },
  seeMore: { color: palette.primaryDark, fontWeight: '700' },

  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: spacing(2),
    borderRadius: radius.lg,
    marginTop: spacing(1.5),
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
    gap: spacing(2),
  },
  taskTitle: { color: palette.text, fontWeight: '700' },
  taskDesc: { color: palette.subtext, fontSize: 12, marginTop: 2 },
  chev: { color: palette.subtext, fontSize: 24, paddingHorizontal: spacing(1) },
});
