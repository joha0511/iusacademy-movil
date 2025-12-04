// src/screens/estudiante/Tramites.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palette, spacing, radius } from '../../theme/theme';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

/* ------------------ Tipos y constantes ------------------ */
type Municipality = 'Cochabamba' | 'Sacaba';

type Step = {
  key: string;
  title: string;
  icon: string;
  iconLib?: 'mci' | 'ion'; // 'mci' = MaterialCommunityIcons, 'ion' = Ionicons
  desc: string;
  tips?: string[];
  links?: { label: string; url: string }[];
  checklist?: string[];
  quiz?: { q: string; a: string[]; correctIndex: number };
};

type ProgressState = {
  municipality: Municipality;
  expanded: Record<string, boolean>;
  doneSteps: Record<string, boolean>;
  doneChecklist: Record<string, boolean[]>;
};

const STORAGE_TRAMITES = 'IUSACAD_TRAMITES_VISACION_V1';
const STORAGE_CALENDAR = 'IUSACAD_CAL_NOTES_V6'; // mismo que Calendario

/* ------------------ Data del flujo didáctico ------------------ */
const STEPS: Step[] = [
  {
    key: 'minuta',
    title: 'Realizar minuta',
    icon: 'file-document-edit-outline',
    iconLib: 'mci',
    desc:
      'La minuta de compraventa contiene derechos y obligaciones de comprador y vendedor. Es base legal para la visación y protocolización.',
    tips: [
      'Verifica datos del inmueble y de las partes.',
      'Evita tachones y asegúrate de las firmas.',
    ],
    links: [
      { label: 'Ejemplo de Minuta (PDF)', url: 'https://example.com/minuta.pdf' },
    ],
    checklist: ['Datos completos', 'Firmas correctas', 'Sin inconsistencias'],
    quiz: {
      q: '¿Para qué sirve la minuta?',
      a: [
        'Para pedir la proforma al banco',
        'Para formalizar derechos y obligaciones de las partes',
        'Para registrar impuestos',
      ],
      correctIndex: 1,
    },
  },
  {
    key: 'requisitos',
    title: 'Completar requisitos',
    icon: 'list-outline',
    iconLib: 'ion',
    desc:
      'Reúne memorial, minuta, RTA, plano, catastro, impuestos, cédulas, y otros según municipio.',
    tips: [
      'Saca copia simple de todo.',
      'Lleva originales para verificación.',
    ],
    links: [
      { label: 'Ejemplo de Memorial', url: 'https://example.com/memorial.pdf' },
      { label: 'Información RTA y Plano', url: 'https://example.com/rta-plano' },
      { label: 'Información Catastro', url: 'https://example.com/catastro' },
    ],
    checklist: [
      'Memorial al Subalcalde',
      'Minuta original + 2 copias',
      'Título (DDRR)',
      'RPA y Plano de lote',
      'Catastro',
      'Impuestos 5 gestiones',
      'CI propietarios',
      'Poder (si aplica)',
      'Valorados',
    ],
  },
  {
    key: 'subalcaldia',
    title: 'Ingresar en Subalcaldía',
    icon: 'office-building-outline',
    iconLib: 'mci',
    desc:
      'El trámite se ingresa en ventanilla única de tu Subalcaldía. Elige la sede correcta según tu zona.',
    tips: ['Compra valorados y legaliza RTA/Plano/Catastro si corresponde.'],
    links: [{ label: 'Ubicaciones Subalcaldías', url: 'https://example.com/subalcaldias' }],
    checklist: [
      'Elegir Subalcaldía correcta',
      'Comprar valorados',
      'Legalizar RTA y Plano',
      'Legalizar Catastro',
      'Ingresar en ventanilla única',
    ],
  },
  {
    key: 'seguimiento',
    title: 'Seguimiento interno',
    icon: 'progress-clock',
    iconLib: 'mci',
    desc:
      'Tres áreas revisan tu trámite: Asesor Legal, Catastro y Bienes Inmuebles. Tiempo estimado: 10 días hábiles.',
    checklist: ['Asesor Legal', 'Catastro', 'Bienes Inmuebles'],
    tips: ['Guarda tu número de trámite.'],
  },
  {
    key: 'proforma',
    title: 'Cancelar proforma',
    icon: 'bank',
    iconLib: 'mci',
    desc:
      'Recoge la proforma en Bienes Inmuebles, cancélala en banco y entrega la copia del comprobante.',
    checklist: [
      'Recoger proforma',
      'Pagar en banco',
      'Sacar fotocopia del comprobante',
      'Entregar en Bienes Inmuebles',
    ],
    links: [{ label: 'Ejemplo de Proforma', url: 'https://example.com/proforma.jpg' }],
  },
  {
    key: 'recoger',
    title: 'Recoger minuta visada',
    icon: 'file-check-outline',
    iconLib: 'mci',
    desc:
      'Acércate a ventanilla única con tu número de trámite. Firma en libro de entregas y recoge la minuta.',
    checklist: ['Ventanilla única', 'Libro de entregas', 'Minuta visada'],
  },
  {
    key: 'protocolizar',
    title: 'Protocolizar en notaría',
    icon: 'file-document-outline',
    iconLib: 'mci',
    desc:
      'El notario incorpora tu documento al protocolo. Aporta minuta, RTA legalizado, impuesto a la transferencia, y firman ambas partes.',
    checklist: [
      'Elegir notaría',
      'Entregar minuta visada',
      'Entregar RTA legalizado',
      'Entregar IT',
      'Firmas (comprador y vendedor)',
      'Recoger testimonio',
    ],
  },
  {
    key: 'sello',
    title: 'Sello seco',
    icon: 'certificate-outline',
    iconLib: 'mci',
    desc:
      'Compra 2 timbres de 10 Bs y realiza el sello seco con el asesor legal (si corresponde al flujo).',
    checklist: ['Comprar timbres', 'Ir con asesor legal', 'Pegar sello'],
  },
  {
    key: 'ddrr',
    title: 'Ingresar a DDRR',
    icon: 'archive-arrow-down',
    iconLib: 'mci',
    desc:
      'Prepara juegos de copias (testimonio, folio real, certificados y planos, IT, CIs) y presenta tu trámite a Derechos Reales.',
    checklist: [
      '3 copias testimonio',
      '3 copias folio real',
      '3 copias certificado lote legalizado',
      '3 copias RTA legalizado',
      '3 copias plano legalizado',
      '3 copias IT',
      '3 copias CI comprador y vendedor',
      '3 copias impuesto última gestión',
    ],
  },
];

/* ------------------ Componente principal ------------------ */
export default function Tramites() {
  const [state, setState] = useState<ProgressState>({
    municipality: 'Cochabamba',
    expanded: {},
    doneSteps: {},
    doneChecklist: {},
  });

  const [showMenu, setShowMenu] = useState(false);

  // Progreso total
  const progress = useMemo(() => {
    const total = STEPS.length;
    const done = Object.values(state.doneSteps).filter(Boolean).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [state.doneSteps]);

  // Cargar / Guardar
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_TRAMITES);
      if (raw) setState(JSON.parse(raw));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_TRAMITES, JSON.stringify(state));
  }, [state]);

  const toggleExpand = (k: string) =>
    setState((s) => ({ ...s, expanded: { ...s.expanded, [k]: !s.expanded[k] } }));

  const toggleChecklistItem = (stepKey: string, idx: number) =>
    setState((s) => {
      const arr = s.doneChecklist[stepKey] || [];
      const next = [...arr];
      next[idx] = !next[idx];
      return { ...s, doneChecklist: { ...s.doneChecklist, [stepKey]: next } };
    });

  const markStepDone = (k: string) =>
    setState((s) => ({ ...s, doneSteps: { ...s.doneSteps, [k]: !s.doneSteps[k] } }));

  // Crear nota en Calendario (hoy) con la categoría "tarea"
  const addCalendarNote = async (title: string) => {
    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10);
    try {
      const raw = await AsyncStorage.getItem(STORAGE_CALENDAR);
      const notes = raw ? JSON.parse(raw) : [];
      notes.push({
        id: String(Date.now()),
        date: dateKey,
        title,
        category: 'tarea',
        description: 'Agregado desde Trámites',
        time: undefined,
        done: false,
      });
      await AsyncStorage.setItem(STORAGE_CALENDAR, JSON.stringify(notes));
      Alert.alert('Calendario', 'Se agregó una nota para hoy.');
    } catch (e) {
      Alert.alert('Error', 'No se pudo agregar al calendario.');
    }
  };

  // Animación barra de progreso
  const bar = useRef(new Animated.Value(progress.pct)).current;
  useEffect(() => {
    Animated.timing(bar, { toValue: progress.pct, duration: 350, useNativeDriver: false }).start();
  }, [progress.pct, bar]);

  const barWidth = bar.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <>
      <View style={styles.container}>
        {/* Header con título y botón de menú derecha */}
        <View style={styles.headerRow}>
          {/* placeholder izquierda para centrar el título */}
          <View style={{ width: 42 }} />
          <Text style={styles.title}>Trámites</Text>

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

        <ScrollView contentContainerStyle={{ paddingBottom: spacing(5) }}>
          {/* Selector de municipio */}
          <View style={styles.selectorCard}>
            <Text style={styles.sectionTitle}>Municipio</Text>
            <View style={styles.segment}>
              {(['Cochabamba', 'Sacaba'] as Municipality[]).map((m) => {
                const active = state.municipality === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setState((s) => ({ ...s, municipality: m }))}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  >
                    <Text style={[styles.segmentTxt, active && styles.segmentTxtActive]}>{m}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.hint}>
              * Algunas rutas y requisitos pueden variar según el municipio seleccionado.
            </Text>
          </View>

          {/* Progreso */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progreso</Text>
              <Text style={styles.progressPct}>{progress.pct}%</Text>
            </View>
            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, { width: barWidth }]} />
            </View>
            <Text style={styles.progressFoot}>
              {progress.done} de {progress.total} pasos completados
            </Text>
          </View>

          {/* Pasos didácticos */}
          {STEPS.map((step, idx) => {
            const expanded = !!state.expanded[step.key];
            const checklist = step.checklist || [];
            const stepDone = !!state.doneSteps[step.key];

            return (
              <View key={step.key} style={styles.card}>
                {/* Header del paso */}
                <Pressable onPress={() => toggleExpand(step.key)} style={styles.stepHeader}>
                  <View
                    style={[
                      styles.iconChip,
                      { backgroundColor: '#FFF3E9', borderColor: '#F3D0C6' },
                    ]}
                  >
                    {step.iconLib === 'ion' ? (
                      <Ionicons name={step.icon as any} size={18} color={palette.text} />
                    ) : (
                      <MaterialCommunityIcons
                        name={step.icon as any}
                        size={18}
                        color={palette.text}
                      />
                    )}
                  </View>
                  <Text style={styles.stepTitle}>
                    {idx + 1}. {step.title}
                  </Text>

                  <View style={styles.headerActions}>
                    {stepDone && (
                      <View style={styles.doneBadge}>
                        <Ionicons name="checkmark-circle" size={16} color="#2E7D32" />
                        <Text style={styles.doneBadgeTxt}>Hecho</Text>
                      </View>
                    )}
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={palette.subtext}
                    />
                  </View>
                </Pressable>

                {/* Cuerpo */}
                {expanded && (
                  <View style={styles.stepBody}>
                    <Text style={styles.stepDesc}>{step.desc}</Text>

                    {!!step.tips?.length && (
                      <View style={styles.tipsBox}>
                        {step.tips.map((t, i) => (
                          <View key={i} style={styles.tipRow}>
                            <Ionicons
                              name="bulb-outline"
                              size={14}
                              color={palette.primaryDark}
                            />
                            <Text style={styles.tipTxt}>{t}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {!!step.links?.length && (
                      <View style={styles.linksWrap}>
                        {step.links.map((lnk, i) => (
                          <Pressable
                            key={i}
                            onPress={() => Linking.openURL(lnk.url)}
                            style={styles.linkBtn}
                          >
                            <Ionicons
                              name="document-text-outline"
                              size={14}
                              color={palette.primaryDark}
                            />
                            <Text style={styles.linkTxt}>{lnk.label}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}

                    {/* Checklist */}
                    {checklist.length > 0 && (
                      <>
                        <Text style={styles.checklistTitle}>Checklist</Text>
                        <View style={{ gap: spacing(1) }}>
                          {checklist.map((item, i) => {
                            const checked =
                              !!(state.doneChecklist[step.key] || [])[i];
                            return (
                              <Pressable
                                key={i}
                                onPress={() => toggleChecklistItem(step.key, i)}
                                style={[
                                  styles.checkRow,
                                  checked && styles.checkRowDone,
                                ]}
                              >
                                <View
                                  style={[
                                    styles.checkBox,
                                    checked && styles.checkBoxOn,
                                  ]}
                                >
                                  {checked && (
                                    <Ionicons
                                      name="checkmark"
                                      size={14}
                                      color="#fff"
                                    />
                                  )}
                                </View>
                                <Text
                                  style={[
                                    styles.checkTxt,
                                    checked && styles.checkTxtDone,
                                  ]}
                                >
                                  {item}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </>
                    )}

                    {/* Mini-quiz (si hay) */}
                    {step.quiz && (
                      <Quiz
                        q={step.quiz.q}
                        options={step.quiz.a}
                        correctIndex={step.quiz.correctIndex}
                      />
                    )}

                    {/* Acciones del paso */}
                    <View style={styles.actionsRow}>
                      <Pressable
                        onPress={() =>
                          addCalendarNote(`Trámite: ${step.title}`)
                        }
                        style={[
                          styles.secondaryBtn,
                          { borderColor: '#F3D0C6' },
                        ]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={16}
                          color={palette.primaryDark}
                        />
                        <Text
                          style={[
                            styles.secondaryTxt,
                            { color: palette.primaryDark },
                          ]}
                        >
                          Agregar al calendario
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => markStepDone(step.key)}
                        style={[
                          styles.primaryBtn,
                          { backgroundColor: palette.primaryDark },
                        ]}
                      >
                        <Ionicons
                          name={
                            stepDone
                              ? 'reload-outline'
                              : 'checkmark-circle-outline'
                          }
                          size={16}
                          color="#fff"
                        />
                        <Text style={styles.primaryTxt}>
                          {stepDone ? 'Desmarcar paso' : 'Marcar paso'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          {/* Sugerencia final */}
          <View style={[styles.card, { padding: spacing(2) }]}>
            <Text style={styles.finalTitle}>Siguiente</Text>
            <Text style={styles.stepDesc}>
              Cuando termines la visación, continúa con{' '}
              <Text style={{ fontWeight: '800' }}>Protocolizar</Text> y luego
              <Text style={{ fontWeight: '800' }}> DDRR</Text>. Puedes volver aquí
              en cualquier momento: tu progreso queda guardado.
            </Text>
          </View>
        </ScrollView>
      </View>

      {/* Menú lateral del estudiante */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

/* ------------------ Mini-quiz simple ------------------ */
function Quiz({
  q,
  options,
  correctIndex,
}: {
  q: string;
  options: string[];
  correctIndex: number;
}) {
  const [answer, setAnswer] = useState<number | null>(null);
  const correct = answer !== null && answer === correctIndex;
  return (
    <View style={styles.quizBox}>
      <Text style={styles.quizQ}>{q}</Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        {options.map((opt, i) => {
          const active = answer === i;
          const isCorrect = answer !== null && i === correctIndex;
          return (
            <Pressable
              key={i}
              onPress={() => setAnswer(i)}
              style={[
                styles.quizOpt,
                active && {
                  borderColor: palette.primaryDark,
                  backgroundColor: '#FFF3E9',
                },
                isCorrect && {
                  borderColor: '#9CDBA6',
                  backgroundColor: '#EAFBEF',
                },
              ]}
            >
              <Text style={styles.quizOptTxt}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
      {answer !== null && (
        <View style={{ marginTop: spacing(1) }}>
          {correct ? (
            <Text style={{ color: '#2E7D32', fontWeight: '700' }}>
              ✅ ¡Correcto!
            </Text>
          ) : (
            <Text style={{ color: '#B00020', fontWeight: '700' }}>
              ✗ No es correcto, revisa la descripción del paso.
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

/* ------------------ Estilos ------------------ */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👈 igual que las otras vistas
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },
  title: { fontSize: 20, fontWeight: '800', color: palette.text },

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

  selectorCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    marginBottom: spacing(1.5),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  sectionTitle: { fontWeight: '800', color: palette.text, marginBottom: 8 },
  segment: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(0.8),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
  },
  segmentBtnActive: { backgroundColor: palette.primarySoft },
  segmentTxt: { color: palette.text, fontWeight: '700' },
  segmentTxtActive: { color: palette.primaryDark },
  hint: { marginTop: 6, color: palette.subtext, fontSize: 12 },

  progressCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    marginBottom: spacing(1.5),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: { color: palette.subtext, fontWeight: '700' },
  progressPct: { color: palette.text, fontWeight: '800' },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F8E7E0',
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: palette.primaryDark },
  progressFoot: { marginTop: 6, color: palette.subtext, fontSize: 12 },

  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(2),
    marginBottom: spacing(1.5),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },

  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(1),
  },
  iconChip: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginRight: spacing(1.5),
  },
  stepTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: palette.text },

  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#E7FFE8',
    borderWidth: 1,
    borderColor: '#B8E7BC',
  },
  doneBadgeTxt: { color: '#2E7D32', fontWeight: '800', fontSize: 12 },

  stepBody: { marginTop: spacing(1), gap: spacing(1) },
  stepDesc: { color: palette.text, lineHeight: 20 },

  tipsBox: {
    backgroundColor: '#FFF7F2',
    borderRadius: radius.lg,
    padding: spacing(1.2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipTxt: { color: palette.text },

  linksWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFF1E8',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  linkTxt: { color: palette.primaryDark, fontWeight: '800', fontSize: 12 },

  checklistTitle: { fontWeight: '800', color: palette.text, marginTop: 4 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
  },
  checkRowDone: { backgroundColor: '#FDF1E8' },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkBoxOn: {
    backgroundColor: palette.primaryDark,
    borderColor: palette.primaryDark,
  },
  checkTxt: { color: palette.text },
  checkTxtDone: {
    textDecorationLine: 'line-through',
    color: palette.subtext,
  },

  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: '#fff',
    borderWidth: 1,
  },
  secondaryTxt: { fontWeight: '800' },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: palette.primaryDark,
  },
  primaryTxt: { color: '#fff', fontWeight: '800' },

  quizBox: {
    marginTop: 6,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#D9CCFF',
    backgroundColor: '#EEE7FF',
    padding: spacing(1.2),
  },
  quizQ: { fontWeight: '800', color: palette.text },
  quizOpt: {
    borderWidth: 1,
    borderColor: '#E1E1E1',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  quizOptTxt: { color: palette.text },

  finalTitle: { fontWeight: '800', color: palette.text, marginBottom: 6 },
});
