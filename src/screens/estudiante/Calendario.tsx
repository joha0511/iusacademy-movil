// src/screens/estudiante/Calendario.tsx 
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  Alert,
  Platform,
  Animated,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing, radius } from '../../theme/theme';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

/* ---------------------- Tipos ---------------------- */
type CategoryKey = 'tarea' | 'simulador' | 'examen' | 'personal';

type Note = {
  id: string;
  date: string;          // YYYY-MM-DD
  title: string;
  description?: string;
  time?: string;         // HH:mm
  category: CategoryKey;
  done?: boolean;
};

/* ------------------ Utilidades fecha ------------------ */
const fmt = (d: Date) => d.toISOString().slice(0, 10);
const isSameDay = (a: string, b: string) => a === b;

function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function addMonths(d: Date, n: number) { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
function startOfWeek(d: Date) { const w = (d.getDay() + 6) % 7; return addDays(d, -w); }
function startOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function monthMatrix(anchor: Date) {
  const first = startOfMonth(anchor);
  const gridStart = startOfWeek(first);
  return Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => addDays(gridStart, w * 7 + i)),
  );
}
const WEEK_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const monthLabel = (d: Date) => d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

/* --------------- Paleta pastel por categoría --------------- */
const CAT_THEME: Record<CategoryKey, {
  accent: string;
  soft: string;
  border: string;
  chipBg: string;
  chipFg: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
}> = {
  simulador: {
    accent: '#9C7AE3',
    soft:   '#F2ECFF',
    border: '#D9CCFF',
    chipBg: '#EEE7FF',
    chipFg: '#6B51C8',
    icon: 'book-check-outline',
    label: 'Tarea',
  },
  tarea: {
    accent: '#F27C49',
    soft: '#FFF3E9',
    border: '#F3D0C6',
    chipBg: '#FFF3E9',
    chipFg: '#DE6E2F',
    icon: 'scale-balance',
    label: 'Simulador',
  },
  examen: {
    accent: '#E07272',
    soft: '#FFECEC',
    border: '#F5B9B9',
    chipBg: '#FFE6E6',
    chipFg: '#C43C3C',
    icon: 'file-certificate-outline',
    label: 'Examen',
  },
  personal: {
    accent: '#4A90E2',
    soft: '#EAF5FF',
    border: '#CDE6FF',
    chipBg: '#EAF7FF',
    chipFg: '#2B6CB0',
    icon: 'account-circle-outline',
    label: 'Personal',
  },
};

const STORAGE_KEY = 'IUSACAD_CAL_NOTES_V6';

export default function Calendario() {
  const today = fmt(new Date());

  const [mode, setMode] = useState<'week' | 'month'>('week');
  const [cursor, setCursor] = useState<Date>(new Date());
  const [selected, setSelected] = useState<string>(today);

  const [notes, setNotes] = useState<Note[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Modal de detalle
  const [showDetail, setShowDetail] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [fTitle, setFTitle] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fTime, setFTime] = useState<string | undefined>(undefined);
  const [fCat, setFCat] = useState<CategoryKey>('tarea');

  // Time picker
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  // animación FAB
  const fabScale = useRef(new Animated.Value(1)).current;

  // menú lateral
  const [showMenu, setShowMenu] = useState(false);

  /* -------------- Cargar / Guardar notas -------------- */
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setNotes(JSON.parse(raw));
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes, hydrated]);

  /* ---------------------- Derivados ---------------------- */
  const notesMap = useMemo(() => {
    const m = new Map<string, Note[]>();
    notes.forEach((n) => {
      if (!m.has(n.date)) m.set(n.date, []);
      m.get(n.date)!.push(n);
    });
    return m;
  }, [notes]);

  const dayNotes = useMemo(
    () => (notesMap.get(selected) || []).sort((a, b) => (a.time || '') > (b.time || '') ? 1 : -1),
    [notesMap, selected]
  );

  const pending = useMemo(
    () => notes.filter((n) => !n.done).sort((a, b) => (a.date + (a.time || '')) > (b.date + (b.time || '')) ? 1 : -1),
    [notes]
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursor);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursor]);

  const grid = useMemo(() => monthMatrix(cursor), [cursor]);

  const theme = CAT_THEME[fCat];

  /* ---------------------- Acciones ---------------------- */
  const goPrev = () => setCursor(mode === 'week' ? addDays(cursor, -7) : addMonths(cursor, -1));
  const goNext = () => setCursor(mode === 'week' ? addDays(cursor, +7) : addMonths(cursor, +1));
  const goToday = () => { const now = new Date(); setCursor(now); setSelected(fmt(now)); };

  const openCreate = () => {
    setEditId(null);
    setFTitle('');
    setFDesc('');
    setFTime(undefined);
    setFCat('tarea');
    setShowDetail(true);
  };

  const openEdit = (n: Note) => {
    setEditId(n.id);
    setFTitle(n.title);
    setFDesc(n.description || '');
    setFTime(n.time);
    setFCat(n.category);
    setShowDetail(true);
  };

  const saveDetail = () => {
    if (!fTitle.trim()) return;
    const payload: Note = {
      id: editId || String(Date.now()),
      date: selected,
      title: fTitle.trim(),
      description: fDesc.trim() || undefined,
      time: fTime,
      category: fCat,
      done: false,
    };
    setNotes((p) => editId ? p.map(n => n.id === editId ? payload : n) : [...p, payload]);
    setShowDetail(false);
  };

  const askDelete = (id: string) => {
    Alert.alert('Eliminar nota', '¿Seguro que deseas eliminar esta nota?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => setNotes(p => p.filter(n => n.id !== id)) },
    ]);
  };

  const toggleDone = (id: string) => setNotes(p => p.map(n => n.id === id ? { ...n, done: !n.done } : n));

  const handlePickTime = (date: Date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    setFTime(`${hh}:${mm}`);
    setTimePickerVisible(false);
  };

  /* ------------------------ UI ------------------------ */
  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(14) }}
      >
        {/* Header propio de la pantalla */}
        <View style={styles.headerRow}>
          <Pressable style={styles.headerBtn} onPress={goToday}>
            <Ionicons name="refresh" size={18} color={palette.text} />
          </Pressable>

          <Text style={styles.title}>Calendario</Text>

          {/* Botón menú derecha */}
          <Pressable style={styles.menuButton} onPress={() => setShowMenu(true)}>
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
          </Pressable>
        </View>

        {/* Mes y flechas */}
        <View style={styles.monthRow}>
          <Pressable onPress={goPrev} hitSlop={10} style={styles.arrowOnly}>
            <Ionicons name="chevron-back" size={22} color={palette.text} />
          </Pressable>
          <Text style={styles.monthLabel}>{monthLabel(cursor)}</Text>
          <Pressable onPress={goNext} hitSlop={10} style={styles.arrowOnly}>
            <Ionicons name="chevron-forward" size={22} color={palette.text} />
          </Pressable>
        </View>

        {/* Switch semana / mes */}
        <View style={styles.switcher}>
          <Pressable
            onPress={() => setMode('week')}
            style={[styles.pill, mode === 'week' && styles.pillActive]}
          >
            <Text style={[styles.pillTxt, mode === 'week' && styles.pillTxtActive]}>
              Semana
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('month')}
            style={[styles.pill, mode === 'month' && styles.pillActive]}
          >
            <Text style={[styles.pillTxt, mode === 'month' && styles.pillTxtActive]}>
              Mes
            </Text>
          </Pressable>
        </View>

        {/* Calendario */}
        <View style={styles.calendarCard}>
          <View style={styles.weekHeader}>
            {WEEK_LABELS.map((l) => (
              <Text key={l} style={styles.weekHeaderTxt}>
                {l}
              </Text>
            ))}
          </View>

          {mode === 'week' ? (
            <View style={styles.weekRow}>
              {weekDays.map((d) => {
                const key = fmt(d);
                const inMonth = d.getMonth() === cursor.getMonth();
                const isToday = isSameDay(key, today);
                const isSelected = isSameDay(key, selected);
                const count = (notesMap.get(key)?.length || 0);
                return (
                  <Pressable
                    key={key}
                    onPress={() => setSelected(key)}
                    style={styles.weekDay}
                  >
                    <View
                      style={[
                        styles.dayBubble,
                        isSelected && styles.dayBubbleSelected,
                        isToday && !isSelected && styles.dayBubbleToday,
                        !inMonth && { opacity: 0.45 },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isSelected && { color: palette.primaryDark },
                        ]}
                      >
                        {d.getDate()}
                      </Text>
                      {count > 0 && (
                        <View style={[styles.dot, { width: 8, height: 8 }]} />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View>
              {grid.map((row, idx) => (
                <View key={idx} style={styles.monthGridRow}>
                  {row.map((d) => {
                    const key = fmt(d);
                    const inMonth = d.getMonth() === cursor.getMonth();
                    const isToday = isSameDay(key, today);
                    const isSelected = isSameDay(key, selected);
                    const count = (notesMap.get(key)?.length || 0);
                    return (
                      <Pressable
                        key={key}
                        onPress={() => setSelected(key)}
                        style={styles.monthCell}
                      >
                        <View
                          style={[
                            styles.dayBubble,
                            isSelected && styles.dayBubbleSelected,
                            isToday && !isSelected && styles.dayBubbleToday,
                            !inMonth && { opacity: 0.4 },
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              isSelected && { color: palette.primaryDark },
                            ]}
                          >
                            {d.getDate()}
                          </Text>
                          {count > 0 && (
                            <View style={[styles.dot, { width: 8, height: 8 }]} />
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Agenda del día */}
        <Text style={styles.sectionTitle}>
          {new Date(selected).toLocaleDateString('es-ES', {
            weekday: 'long',
            day: '2-digit',
            month: 'short',
          })}
        </Text>
        <View style={styles.card}>
          {dayNotes.length === 0 ? (
            <Text style={styles.emptyText}>No tienes notas para este día.</Text>
          ) : (
            <View>
              {dayNotes.map((item, idx) => (
                <View key={item.id}>
                  <View style={styles.noteRow}>
                    <Pressable
                      onPress={() => toggleDone(item.id)}
                      style={[styles.stateBadge, item.done && styles.stateDone]}
                    >
                      <MaterialCommunityIcons
                        name={item.done ? 'check-circle' : 'progress-clock'}
                        size={18}
                        color={item.done ? '#2E7D32' : palette.primaryDark}
                      />
                    </Pressable>

                    <Pressable
                      style={{ flex: 1 }}
                      onPress={() => openEdit(item)}
                    >
                      <View style={styles.noteHeader}>
                        <View
                          style={[
                            styles.catChip,
                            {
                              backgroundColor:
                                CAT_THEME[item.category].chipBg,
                              borderColor: CAT_THEME[item.category].border,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={CAT_THEME[item.category].icon}
                            size={14}
                            color={CAT_THEME[item.category].chipFg}
                          />
                          <Text
                            style={[
                              styles.catChipTxt,
                              { color: CAT_THEME[item.category].chipFg },
                            ]}
                          >
                            {CAT_THEME[item.category].label}
                          </Text>
                        </View>

                        {!!item.time && (
                          <View style={styles.timeChip}>
                            <Ionicons
                              name="time-outline"
                              size={12}
                              color={palette.primaryDark}
                            />
                            <Text style={styles.timeChipTxt}>
                              {item.time}
                            </Text>
                          </View>
                        )}
                      </View>

                      <Text style={styles.noteTitle}>{item.title}</Text>
                      {!!item.description && (
                        <Text numberOfLines={2} style={styles.noteDesc}>
                          {item.description}
                        </Text>
                      )}
                    </Pressable>

                    <Pressable
                      onPress={() => askDelete(item.id)}
                      style={[styles.iconBtn, styles.deleteBtn]}
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color="#C44242"
                      />
                    </Pressable>
                  </View>

                  {idx < dayNotes.length - 1 && (
                    <View style={{ height: spacing(1) }} />
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Pendientes */}
        <Text style={[styles.sectionTitle, { marginTop: spacing(1) }]}>
          Notas pendientes
        </Text>
        <View style={styles.card}>
          {pending.length === 0 ? (
            <Text style={styles.emptyText}>Sin pendientes 🎉</Text>
          ) : (
            <View>
              {pending.map((item, idx) => (
                <View key={item.id}>
                  <View style={styles.noteRow}>
                    <View
                      style={[
                        styles.dot,
                        { width: 10, height: 10, marginTop: 0 },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <View style={styles.noteHeader}>
                        <View
                          style={[
                            styles.catChip,
                            {
                              backgroundColor:
                                CAT_THEME[item.category].chipBg,
                              borderColor: CAT_THEME[item.category].border,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={CAT_THEME[item.category].icon}
                            size={14}
                            color={CAT_THEME[item.category].chipFg}
                          />
                          <Text
                            style={[
                              styles.catChipTxt,
                              { color: CAT_THEME[item.category].chipFg },
                            ]}
                          >
                            {CAT_THEME[item.category].label}
                          </Text>
                        </View>
                        <Text style={styles.noteTime}>
                          {new Date(item.date).toLocaleDateString('es-ES', {
                            weekday: 'short',
                            day: '2-digit',
                            month: 'short',
                          })}
                          {item.time ? ` — ${item.time}` : ''}
                        </Text>
                      </View>
                      <Text style={styles.noteTitle}>{item.title}</Text>
                    </View>

                    <Pressable
                      onPress={() => openEdit(item)}
                      style={[styles.iconBtn, styles.editBtn]}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={18}
                        color={palette.primaryDark}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => askDelete(item.id)}
                      style={[styles.iconBtn, styles.deleteBtn]}
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color="#C44242"
                      />
                    </Pressable>
                  </View>

                  {idx < pending.length - 1 && (
                    <View style={{ height: spacing(1) }} />
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* FAB crear */}
      <Animated.View
        style={[styles.fabWrap, { transform: [{ scale: fabScale }] }]}
      >
        <Pressable
          style={[styles.fab, { backgroundColor: theme.accent }]}
          onPress={() => {
            Animated.sequence([
              Animated.spring(fabScale, {
                toValue: 0.92,
                useNativeDriver: true,
              }),
              Animated.spring(fabScale, {
                toValue: 1,
                friction: 3,
                useNativeDriver: true,
              }),
            ]).start();
            openCreate();
          }}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </Animated.View>

      {/* Modal Detalle */}
      <Modal
        transparent
        animationType="fade"
        visible={showDetail}
        onRequestClose={() => setShowDetail(false)}
      >
        <Pressable
          style={styles.modalWrap}
          onPress={() => setShowDetail(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              { borderColor: theme.border, borderWidth: 1 },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalTitle}>
              {editId ? 'Editar nota' : 'Nueva nota'}
            </Text>

            <Text style={styles.label}>Título</Text>
            <TextInput
              value={fTitle}
              onChangeText={setFTitle}
              placeholder="Ej. Preparar simulación oral"
              placeholderTextColor={palette.subtext}
              style={styles.input}
            />

            <Text style={styles.label}>Descripción</Text>
            <TextInput
              value={fDesc}
              onChangeText={setFDesc}
              placeholder="Detalles, materiales, etc."
              placeholderTextColor={palette.subtext}
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              multiline
            />

            <View style={styles.inline}>
              {/* Hora */}
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Hora</Text>

                <View style={styles.timeDisplayWrap}>
                  <View
                    style={[
                      styles.timeDisplay,
                      {
                        backgroundColor: fTime ? theme.soft : '#fff',
                        borderColor: theme.border,
                      },
                      !fTime && styles.timeDisplayEmpty,
                    ]}
                  >
                    <Ionicons
                      name="time-outline"
                      size={14}
                      color={fTime ? theme.accent : palette.subtext}
                    />
                    <Text
                      style={[
                        styles.timeDisplayTxt,
                        { color: fTime ? theme.accent : palette.subtext },
                      ]}
                    >
                      {fTime ? fTime : 'Sin hora'}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={[
                    styles.pickBtn,
                    { backgroundColor: theme.accent },
                  ]}
                  onPress={() => setTimePickerVisible(true)}
                >
                  <Ionicons
                    name="alarm-outline"
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.pickTxt}>Elegir hora</Text>
                </Pressable>
              </View>

              <View style={{ width: spacing(2) }} />

              {/* Categoría */}
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Categoría</Text>
                <View style={styles.catRow}>
                  {(Object.keys(CAT_THEME) as CategoryKey[]).map((k) => {
                    const active = fCat === k;
                    const c = CAT_THEME[k];
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setFCat(k)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: c.chipBg,
                            borderColor: active ? c.accent : c.border,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={c.icon}
                          size={14}
                          color={c.chipFg}
                        />
                        <Text
                          style={[styles.catTxt, { color: c.chipFg }]}
                        >
                          {c.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.actionBtn, styles.cancelBtn]}
                onPress={() => setShowDetail(false)}
              >
                <Text style={styles.actionTxt}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.actionBtn,
                  { backgroundColor: theme.accent },
                ]}
                onPress={saveDetail}
              >
                <Text
                  style={[styles.actionTxt, { color: '#fff' }]}
                >
                  {editId ? 'Guardar' : 'Agregar'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Selector de hora */}
      <DateTimePickerModal
        isVisible={timePickerVisible}
        mode="time"
        is24Hour
        locale="es_ES"
        onConfirm={handlePickTime}
        onCancel={() => setTimePickerVisible(false)}
        display={Platform.OS === 'ios' ? 'spinner' : 'clock'}
      />

      {/* Menú lateral */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

/* ---------------------- Estilos ---------------------- */
const CELL = `${100 / 7}%`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👈 para que no pase por la cámara
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  title: { fontSize: 20, fontWeight: '800', color: palette.text },

  // botón menú
  menuButton: {
    width: 44,
    height: 44,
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

  monthRow: {
    marginTop: spacing(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowOnly: { padding: 4 },
  monthLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
    textTransform: 'capitalize',
  },

  switcher: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing(2),
    alignSelf: 'center',
  },
  pill: {
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
  },
  pillActive: { backgroundColor: palette.primarySoft },
  pillTxt: { color: palette.text, fontWeight: '700' },
  pillTxtActive: { color: palette.primaryDark },

  calendarCard: {
    backgroundColor: palette.card,
    borderRadius: radius.xl,
    padding: spacing(2),
    marginTop: spacing(2),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginBottom: 6,
  },
  weekHeaderTxt: {
    width: CELL,
    textAlign: 'center',
    color: palette.subtext,
    fontSize: 12,
    fontWeight: '700',
  },

  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { width: CELL, alignItems: 'center', paddingVertical: spacing(0.5) },

  monthGridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  monthCell: { width: CELL, alignItems: 'center', paddingVertical: spacing(0.75) },

  dayBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBubbleSelected: {
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  dayBubbleToday: { borderWidth: 1, borderColor: palette.primary },
  dayText: { color: palette.text, fontWeight: '700' },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.primary,
    marginTop: 2,
  },

  sectionTitle: {
    marginTop: spacing(2),
    color: palette.text,
    fontWeight: '800',
    fontSize: 16,
  },

  card: {
    backgroundColor: palette.card,
    borderRadius: radius.xl,
    padding: spacing(2),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
    marginTop: spacing(1),
  },
  emptyText: { color: palette.subtext },

  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    backgroundColor: '#FFF9F6',
    borderRadius: radius.lg,
    padding: spacing(1.1),
    borderWidth: 1,
    borderColor: '#F6D9CD',
  },
  stateBadge: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: spacing(1),
    paddingVertical: 4,
  },
  stateDone: { backgroundColor: '#E7FFE8', borderColor: '#B8E7BC' },

  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  catChipTxt: { fontWeight: '800', fontSize: 12 },

  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF1E8',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  timeChipTxt: { color: palette.primaryDark, fontWeight: '700', fontSize: 12 },

  noteTitle: { color: palette.text, fontWeight: '800', marginTop: 4 },
  noteDesc: { color: palette.subtext, marginTop: 2, lineHeight: 18 },
  noteTime: { color: palette.subtext, fontSize: 12 },

  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginLeft: 6,
  },
  editBtn: { backgroundColor: palette.primarySoft, borderColor: '#F3D0C6' },
  deleteBtn: { backgroundColor: '#FFF1F1', borderColor: '#F5B9B9' },

  fabWrap: {
    position: 'absolute',
    right: spacing(3),
    bottom: spacing(4) + 12,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },

  modalWrap: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing(3),
  },
  modalCard: {
    width: '100%',
    backgroundColor: palette.card,
    borderRadius: radius.xl,
    padding: spacing(3),
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1),
  },

  label: { color: palette.subtext, marginBottom: 6, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.2),
    color: palette.text,
    backgroundColor: '#fff',
  },
  inline: { flexDirection: 'row', marginTop: spacing(1) },

  timeDisplayWrap: { marginBottom: spacing(1) },
  timeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  timeDisplayEmpty: { borderStyle: 'dashed' },
  timeDisplayTxt: { fontWeight: '800' },

  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.lg,
  },
  pickTxt: { color: '#fff', fontWeight: '800' },

  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catTxt: { fontWeight: '800', fontSize: 12 },

  modalActions: {
    flexDirection: 'row',
    gap: spacing(1.2),
    marginTop: spacing(2),
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing(1.4),
    borderRadius: radius.lg,
  },
  cancelBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  actionTxt: { fontWeight: '800', fontSize: 14, color: palette.text },
});
