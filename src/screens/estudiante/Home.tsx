// src/screens/estudiante/Home.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  ScrollView,
  Image,
  ImageStyle,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { palette, spacing, radius } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

const avatarSrc = require('../../assets/avatar.png');

type DayData = { label: string; value: number };

const WEEK_DATA: DayData[] = [
  { label: 'Lun', value: 20 },
  { label: 'Mar', value: 42 },
  { label: 'Mié', value: 68 },
  { label: 'Jue', value: 35 },
  { label: 'Vie', value: 55 },
  { label: 'Sáb', value: 30 },
  { label: 'Dom', value: 22 },
];

const ALL_TASKS = [
  { id: 't1', title: 'Lectura — Código de Procedimiento Penal', desc: 'Capítulos I–III (resumen y comentarios)' },
  { id: 't2', title: 'Ensayo — Jurisprudencia Constitucional', desc: 'Caso 0012/2021-S2: estructura y conclusiones' },
  { id: 't3', title: 'Simulacro — Audiencia cautelar', desc: 'Rol: defensa. Preparar alegatos y pruebas' },
  { id: 't4', title: 'Cuestionario — Teoría del delito', desc: 'Causas de justificación y culpabilidad' },
  { id: 't5', title: 'Mapa mental — Principios constitucionales', desc: 'Acciones de defensa y garantías' },
  { id: 't6', title: 'Fichas — Doctrina penal', desc: 'Autores clásicos y modernos' },
  { id: 't7', title: 'Resumen — Proceso civil', desc: 'Etapas y plazos principales' },
  { id: 't8', title: 'Simulación — Juicio oral', desc: 'Práctica de interrogatorio y contrainterrogatorio' },
];

export default function Home() {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  // --------- Barras (actividad semanal) ----------
  const barHeights = useRef(WEEK_DATA.map(() => new Animated.Value(0))).current;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxValue = useMemo(() => Math.max(...WEEK_DATA.map(d => d.value)), []);

  useEffect(() => {
    Animated.stagger(
      90,
      barHeights.map((v, i) =>
        Animated.spring(v, {
          toValue: WEEK_DATA[i].value,
          damping: 12,
          mass: 0.8,
          stiffness: 140,
          useNativeDriver: false,
        })
      )
    ).start();
  }, [barHeights]);

  // --------- Donut (acierto última simulación) ----------
  const [accuracy] = useState(76);
  const donutAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(donutAnim, { toValue: accuracy, duration: 900, useNativeDriver: false }).start();
  }, [accuracy, donutAnim]);

  const size = 140;
  const stroke = 14;
  const radiusC = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radiusC;
  const strokeDashoffset = donutAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  // --------- Tareas (ver más) ----------
  const [visibleCount, setVisibleCount] = useState(2);
  const tasksToShow = ALL_TASKS.slice(0, visibleCount);
  const canShowMore = visibleCount < ALL_TASKS.length;
  const showMore = () => setVisibleCount(prev => Math.min(prev + 4, ALL_TASKS.length));

  // nombre desde el usuario autenticado, sin @
  const username = user?.nombre || 'Estudiante';
  const cleanUser = username.replace(/^@/, '');

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(4) }}
      >
        {/* Header */}
        <View style={styles.topRow}>
          <View style={styles.leftHeader}>
            <Image source={avatarSrc} style={styles.avatar} />
            <View>
              <Text style={styles.hello}>Hola, {cleanUser}</Text>
              <Text style={styles.sub}>Bienvenido/a</Text>
            </View>
          </View>

          <Pressable onPress={() => setShowMenu(true)} style={styles.hamburger}>
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* Tarjeta: Actividad semanal */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Actividad (Semana)</Text>
            {activeIndex !== null && (
              <Text style={styles.cardHint}>
                {WEEK_DATA[activeIndex].label}: {WEEK_DATA[activeIndex].value}
              </Text>
            )}
          </View>

          <View style={styles.chart}>
            {WEEK_DATA.map((d, i) => {
              const height = barHeights[i].interpolate({
                inputRange: [0, maxValue],
                outputRange: [8, 160],
              });
              const scale = activeIndex === i ? 1.06 : 1;
              const bg = activeIndex === i ? palette.primaryDark : palette.primary;
              return (
                <Pressable
                  key={d.label}
                  onPress={() => setActiveIndex(i === activeIndex ? null : i)}
                  style={styles.barWrap}
                >
                  <Animated.View
                    style={[
                      styles.bar,
                      { height, backgroundColor: bg, transform: [{ scaleY: scale }] },
                    ]}
                  />
                  <Text style={styles.barLabel}>{d.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.baseLine} />
        </View>

        {/* Tarjeta: Acierto última simulación */}
        <View style={[styles.card, { marginTop: spacing(2) }]}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Acierto en la última simulación</Text>
            <Text style={styles.cardHint}>{accuracy}%</Text>
          </View>

        <View style={styles.donutWrap}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radiusC}
              stroke="#F3E1DA"
              strokeWidth={stroke}
              fill="none"
            />
            <AnimatedCircle
              cx={size / 2}
              cy={size / 2}
              r={radiusC}
              stroke={palette.primary}
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset as unknown as number}
              rotation="-90"
              originX={size / 2}
              originY={size / 2}
            />
          </Svg>

          <View style={styles.donutCenter}>
            <Text style={styles.donutBig}>{accuracy}%</Text>
            <Text style={styles.donutSmall}>última</Text>
          </View>
        </View>
      </View>

      {/* Tareas pendientes */}
      <View style={{ width: '100%', marginTop: spacing(2) }}>
        <View style={styles.listHeader}>
          <Text style={styles.titleSm}>Tareas pendientes</Text>
          {canShowMore && (
            <Pressable onPress={showMore}>
              <Text style={styles.seeMore}>Ver más</Text>
            </Pressable>
          )}
        </View>

        {tasksToShow.map(item => (
          <View key={item.id} style={styles.taskRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.taskTitle}>{item.title}</Text>
              <Text style={styles.taskDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.chev}>›</Text>
          </View>
        ))}
      </View>
    </ScrollView>

    {/* Menú lateral del estudiante */}
    <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
  </>
  );
}

/** Tipado estricto por estilo para evitar errores TS en style props */
type Styles = {
  container: ViewStyle;
  topRow: ViewStyle;
  leftHeader: ViewStyle;
  avatar: ImageStyle;
  hello: TextStyle;
  sub: TextStyle;
  hamburger: ViewStyle;
  line: ViewStyle;

  card: ViewStyle;
  cardHead: ViewStyle;
  cardTitle: TextStyle;
  cardHint: TextStyle;

  chart: ViewStyle;
  barWrap: ViewStyle;
  bar: ViewStyle;
  barLabel: TextStyle;
  baseLine: ViewStyle;

  donutWrap: ViewStyle;
  donutCenter: ViewStyle;
  donutBig: TextStyle;
  donutSmall: TextStyle;

  listHeader: ViewStyle;
  titleSm: TextStyle;
  seeMore: TextStyle;

  taskRow: ViewStyle;
  taskTitle: TextStyle;
  taskDesc: TextStyle;
  chev: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5),   // 👉 más espacio para que nada toque la cámara
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing(2),
  },
  leftHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  avatar: { width: 46, height: 46, borderRadius: 23 },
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
  },
  line: {
    width: 20,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 2,
    borderRadius: 2,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(3),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing(1),
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: palette.text },
  cardHint: { color: palette.primaryDark, fontWeight: '700' },

  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 180,
    marginTop: spacing(1.5),
    paddingHorizontal: spacing(1),
  },
  barWrap: { alignItems: 'center', width: 36 },
  bar: { width: 26, borderRadius: 14, backgroundColor: palette.primary },
  barLabel: { marginTop: spacing(0.75), fontSize: 12, color: palette.subtext },
  baseLine: { height: 2, backgroundColor: '#F3E1DA', marginTop: spacing(1) },

  donutWrap: { alignItems: 'center', marginTop: spacing(1) },
  donutCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -28 }, { translateY: -18 }],
    alignItems: 'center',
  },
  donutBig: { fontSize: 22, fontWeight: '800', color: palette.text },
  donutSmall: { fontSize: 12, color: palette.subtext },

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
    gap: spacing(2),
    backgroundColor: '#fff',
    padding: spacing(2),
    borderRadius: radius.lg,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
    marginTop: spacing(1.5),
  },
  taskTitle: { color: palette.text, fontWeight: '700' },
  taskDesc: { color: palette.subtext, fontSize: 12, marginTop: 2 },
  chev: { color: palette.subtext, fontSize: 24, paddingHorizontal: spacing(1) },
});
