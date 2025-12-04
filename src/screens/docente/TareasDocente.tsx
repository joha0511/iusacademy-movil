// src/screens/docente/TareasDocente.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';

import { palette, spacing, radius } from '../../theme/theme';
import DocenteMenu from '../../navigation/docente/DocenteMenu';

type Estado = 'Pendiente' | 'Revisado';
type Destinatario = 'Individual' | 'Todos';

type TareaDocente = {
  id: string;
  alumno?: string;       // sólo si es Individual
  destinatario: Destinatario;
  titulo: string;
  estado: Estado;
  fecha: string;         // fecha de creación (Hoy, Ayer, etc.)
  plazo: string;         // texto del plazo
  curso: string;
  descripcion: string;
};

type Filtro = 'Todos' | Estado;

const INITIAL_DATA: TareaDocente[] = [
  {
    id: 'T-001',
    alumno: 'María S.',
    destinatario: 'Individual',
    titulo: 'Memorial de Visación',
    estado: 'Pendiente',
    fecha: 'Hoy',
    plazo: 'Entrega: 20/11/2025 · 18:00',
    curso: 'Derecho Procesal Civil',
    descripcion:
      'Revisión de memorial de visación municipal sobre lote urbano. Verificar estructura y fundamentos jurídicos.',
  },
  {
    id: 'T-002',
    alumno: 'Luis A.',
    destinatario: 'Individual',
    titulo: 'Minuta Compra-Venta',
    estado: 'Pendiente',
    fecha: 'Hoy',
    plazo: 'Entrega: 21/11/2025 · 20:00',
    curso: 'Derecho Digital Penal',
    descripcion:
      'Minuta de contrato de compraventa de inmueble. Revisar cláusulas esenciales y posibles vicios de consentimiento.',
  },
  {
    id: 'T-003',
    destinatario: 'Todos',
    titulo: 'Protocolo Notarial — práctica 1',
    estado: 'Revisado',
    fecha: 'Ayer',
    plazo: 'Entrega: 18/11/2025 · 23:59',
    curso: 'Derecho Corporativo Digital',
    descripcion:
      'Protocolo notarial de escritura pública. Actividad grupal para toda la sección, ya revisada.',
  },
];

// Helpers para formatear fecha/hora
function formatDate(d: Date) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatTime(d: Date) {
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

export default function TareasDocente() {
  const [showMenu, setShowMenu] = useState(false);

  // ---- datos / filtro / detalle ----
  const [tareas, setTareas] = useState<TareaDocente[]>(INITIAL_DATA);
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [selected, setSelected] = useState<TareaDocente | null>(null);

  const tareasFiltradas = tareas.filter((t) =>
    filtro === 'Todos' ? true : t.estado === filtro
  );

  // ---- formulario nueva tarea ----
  const [mostrarForm, setMostrarForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [alumno, setAlumno] = useState('');
  const [curso, setCurso] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [destinatarioForm, setDestinatarioForm] =
    useState<Destinatario>('Individual');

  // Combo box materias
  const [showCombo, setShowCombo] = useState(false);
  const MATERIAS = [
    'Derecho Procesal Civil',
    'Derecho Digital Penal',
    'Derecho Corporativo Digital',
  ];

  // Fecha/hora de plazo
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const resetForm = () => {
    setTitulo('');
    setAlumno('');
    setCurso('');
    setDescripcion('');
    setDestinatarioForm('Individual');
    setDueDate(null);
    setShowCombo(false);
  };

  const crearTarea = () => {
    if (!titulo.trim()) return;
    if (destinatarioForm === 'Individual' && !alumno.trim()) return;

    let plazoStr = 'Entrega: sin plazo definido';
    if (dueDate) {
      plazoStr = `Entrega: ${formatDate(dueDate)} · ${formatTime(dueDate)}`;
    }

    const nueva: TareaDocente = {
      id: `T-${Date.now()}`,
      destinatario: destinatarioForm,
      alumno: destinatarioForm === 'Individual' ? alumno.trim() : undefined,
      titulo: titulo.trim(),
      curso: curso || 'Sin curso',
      descripcion:
        descripcion.trim() ||
        'Tarea enviada por el docente. Completar detalles en la calificación.',
      estado: 'Pendiente',
      fecha: 'Hoy',
      plazo: plazoStr,
    };

    setTareas((prev) => [nueva, ...prev]);
    resetForm();
    setMostrarForm(false);
  };

  const eliminarTarea = (id: string) => {
    setTareas((prev) => prev.filter((t) => t.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const getBadgeColors = (estado: Estado) =>
    estado === 'Pendiente'
      ? { backgroundColor: palette.primarySoft, color: palette.primaryDark }
      : { backgroundColor: '#E7FFE8', color: '#2E7D32' };

  // Handlers Date/Time pickers
  const onChangeDate = (event: DateTimePickerEvent, date?: Date) => {
    setShowDatePicker(false);
    if (!date) return;
    setDueDate((prev) => {
      const base = prev ?? new Date();
      const merged = new Date(date);
      merged.setHours(base.getHours());
      merged.setMinutes(base.getMinutes());
      return merged;
    });
  };

  const onChangeTime = (event: DateTimePickerEvent, date?: Date) => {
    setShowTimePicker(false);
    if (!date) return;
    setDueDate((prev) => {
      const base = prev ?? new Date();
      const merged = new Date(base);
      merged.setHours(date.getHours());
      merged.setMinutes(date.getMinutes());
      return merged;
    });
  };

  return (
    <>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Tareas enviadas</Text>
            <Text style={styles.subtitleHeader}>
              Crea y gestiona las tareas asignadas a tus estudiantes.
            </Text>
          </View>

          <Pressable
            style={styles.hamburger}
            onPress={() => setShowMenu(true)}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing(5) }}
        >
          {/* BOTÓN NUEVA TAREA */}
          {!mostrarForm && (
            <Pressable
              style={styles.newTaskBtn}
              onPress={() => setMostrarForm(true)}
            >
              <Text style={styles.newTaskText}>+ Crear nueva tarea</Text>
            </Pressable>
          )}

          {/* FORMULARIO NUEVA TAREA */}
          {mostrarForm && (
            <View style={styles.cardForm}>
              <Text style={styles.formTitle}>Nueva tarea para estudiantes</Text>

              {/* DESTINATARIO */}
              <Text style={styles.label}>¿Para quién es la tarea?</Text>
              <View style={styles.pillsRow}>
                {(['Individual', 'Todos'] as Destinatario[]).map((opt) => (
                  <Pressable
                    key={opt}
                    onPress={() => setDestinatarioForm(opt)}
                    style={[
                      styles.pill,
                      destinatarioForm === opt && styles.pillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        destinatarioForm === opt && styles.pillTextActive,
                      ]}
                    >
                      {opt === 'Individual'
                        ? 'Un estudiante'
                        : 'Todos los estudiantes'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* SOLO SI ES INDIVIDUAL */}
              {destinatarioForm === 'Individual' && (
                <>
                  <Text style={styles.label}>Estudiante</Text>
                  <TextInput
                    value={alumno}
                    onChangeText={setAlumno}
                    placeholder="Ej. Erika C."
                    placeholderTextColor={palette.subtext}
                    style={styles.input}
                  />
                </>
              )}

              <Text style={styles.label}>Título</Text>
              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ej. Memorial de demanda civil"
                placeholderTextColor={palette.subtext}
                style={styles.input}
              />

              {/* MATERIA (COMBO BOX) */}
              <Text style={styles.label}>Curso / Materia</Text>
              <Pressable
                style={styles.comboBox}
                onPress={() => setShowCombo((prev) => !prev)}
              >
                <Text style={styles.comboText}>
                  {curso || 'Seleccionar materia'}
                </Text>
                <Text style={styles.comboArrow}>▼</Text>
              </Pressable>

              {showCombo && (
                <View style={styles.comboList}>
                  {MATERIAS.map((m) => (
                    <Pressable
                      key={m}
                      style={styles.comboItem}
                      onPress={() => {
                        setCurso(m);
                        setShowCombo(false);
                      }}
                    >
                      <Text style={styles.comboItemText}>{m}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* PLAZO DE ENTREGA: FECHA + HORA */}
              <Text style={styles.label}>Plazo de entrega</Text>
              <View style={styles.dueRow}>
                <Pressable
                  style={styles.dueChip}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dueChipLabel}>📅 Fecha</Text>
                  <Text style={styles.dueChipValue}>
                    {dueDate ? formatDate(dueDate) : 'Seleccionar'}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.dueChip}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={styles.dueChipLabel}>⏰ Hora</Text>
                  <Text style={styles.dueChipValue}>
                    {dueDate ? formatTime(dueDate) : 'Seleccionar'}
                  </Text>
                </Pressable>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={dueDate ?? new Date()}
                  mode="date"
                  display="calendar"
                  onChange={onChangeDate}
                />
              )}

              {showTimePicker && (
                <DateTimePicker
                  value={dueDate ?? new Date()}
                  mode="time"
                  display="clock"
                  onChange={onChangeTime}
                />
              )}

              <Text style={styles.label}>Descripción</Text>
              <TextInput
                value={descripcion}
                onChangeText={setDescripcion}
                placeholder="Describe brevemente qué debe entregar el estudiante..."
                placeholderTextColor={palette.subtext}
                style={[styles.input, styles.textArea]}
                multiline
              />

              <View style={styles.formActions}>
                <Pressable
                  style={[styles.actionBtn, styles.cancelBtn]}
                  onPress={() => {
                    resetForm();
                    setMostrarForm(false);
                  }}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>

                <Pressable
                  style={[styles.actionBtn, styles.saveBtn]}
                  onPress={crearTarea}
                >
                  <Text style={styles.saveText}>Guardar tarea</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* FILTRO */}
          <View style={styles.filterHeaderRow}>
            <Text style={styles.listTitle}>Tareas registradas</Text>
          </View>
          <View style={styles.pillsRow}>
            {(['Todos', 'Pendiente', 'Revisado'] as Filtro[]).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFiltro(f)}
                style={[
                  styles.pill,
                  filtro === f && styles.pillActive,
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    filtro === f && styles.pillTextActive,
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* LISTA DE TAREAS */}
          <FlatList
            data={tareasFiltradas}
            scrollEnabled={false}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ paddingBottom: spacing(2) }}
            renderItem={({ item }) => {
              const badgeColors = getBadgeColors(item.estado);

              const destinatarioTexto =
                item.destinatario === 'Todos'
                  ? 'Para: Todos los estudiantes'
                  : `Estudiante: ${item.alumno}`;

              return (
                <Pressable
                  onPress={() => setSelected(item)}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && { opacity: 0.95 },
                  ]}
                >
                  <View style={styles.row}>
                    <Text
                      style={[
                        styles.badge,
                        {
                          backgroundColor: badgeColors.backgroundColor,
                          color: badgeColors.color,
                        },
                      ]}
                    >
                      {item.estado}
                    </Text>
                    <Text style={styles.date}>{item.fecha}</Text>
                  </View>

                  <View style={styles.rowBetween}>
                    <Text style={styles.titulo}>{item.titulo}</Text>
                    <Text style={styles.curso}>{item.curso}</Text>
                  </View>

                  <Text style={styles.destinatario}>{destinatarioTexto}</Text>
                  <Text style={styles.plazo}>{item.plazo}</Text>
                </Pressable>
              );
            }}
          />

          {/* DETALLE DE LA TAREA SELECCIONADA (sin Ir a calificar) */}
          {selected && (
            <View style={styles.detailCard}>
              <Text style={styles.detailTitle}>Detalle de la tarea</Text>

              <View style={styles.detailHeaderRow}>
                <Text style={styles.detailMainTitle}>{selected.titulo}</Text>
                <Text
                  style={[
                    styles.badge,
                    {
                      backgroundColor: getBadgeColors(selected.estado)
                        .backgroundColor,
                      color: getBadgeColors(selected.estado).color,
                    },
                  ]}
                >
                  {selected.estado}
                </Text>
              </View>

              <Text style={styles.detailInfo}>
                Curso:{' '}
                <Text style={styles.detailStrong}>{selected.curso}</Text>
              </Text>

              <Text style={styles.detailInfo}>
                {selected.destinatario === 'Todos'
                  ? 'Para: Todos los estudiantes'
                  : 'Estudiante: '}
                {selected.destinatario === 'Individual' && (
                  <Text style={styles.detailStrong}>{selected.alumno}</Text>
                )}
              </Text>

              <Text style={styles.detailInfo}>
                Plazo:{' '}
                <Text style={styles.detailStrong}>{selected.plazo}</Text>
              </Text>

              <Text style={styles.detailInfo}>
                Fecha de creación:{' '}
                <Text style={styles.detailStrong}>{selected.fecha}</Text>
              </Text>

              <Text style={styles.detailDesc}>{selected.descripcion}</Text>

              <View style={styles.detailFooterRow}>
                <Pressable
                  style={styles.detailCloseBtn}
                  onPress={() => setSelected(null)}
                >
                  <Text style={styles.detailCloseText}>Cerrar</Text>
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Menú lateral docente */}
      <DocenteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(4),
  },

  /* HEADER */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
    gap: spacing(2),
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.text,
  },
  subtitleHeader: {
    fontSize: 12,
    color: palette.subtext,
    marginTop: 4,
  },
  hamburger: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
  },
  line: {
    width: 22,
    height: 2,
    backgroundColor: palette.text,
    borderRadius: 2,
    marginVertical: 2,
  },

  /* BOTÓN NUEVA TAREA */
  newTaskBtn: {
    marginTop: 5,
    marginBottom: spacing(2),
    paddingVertical: spacing(1.6),
    paddingHorizontal: spacing(2),
    borderRadius: 22,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.primary,
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  newTaskText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  /* FORMULARIO */
  cardForm: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(3),
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1),
  },
  label: {
    color: palette.subtext,
    marginBottom: 6,
    fontSize: 13,
    marginTop: spacing(1),
  },
  input: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.2),
    color: palette.text,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },

  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(1),
    marginTop: spacing(2),
  },
  actionBtn: {
    borderRadius: radius.lg,
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(2),
  },
  cancelBtn: { backgroundColor: '#FFF2F2' },
  saveBtn: { backgroundColor: palette.primaryDark },
  cancelText: { color: '#C43C3C', fontWeight: '700' },
  saveText: { color: '#fff', fontWeight: '800' },

  /* PILLS (destinatario + filtros) */
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing(1),
    marginTop: spacing(1),
    marginBottom: spacing(1.5),
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
  },
  pillActive: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  pillText: {
    fontSize: 12,
    color: palette.text,
    fontWeight: '700',
  },
  pillTextActive: {
    color: palette.primaryDark,
  },

  /* COMBO BOX MATERIA */
  comboBox: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.4),
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comboText: {
    color: palette.text,
    fontSize: 14,
  },
  comboArrow: {
    fontSize: 14,
    color: palette.subtext,
  },
  comboList: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    backgroundColor: '#fff',
    marginTop: 4,
    overflow: 'hidden',
  },
  comboItem: {
    paddingVertical: spacing(1.4),
    paddingHorizontal: spacing(2),
  },
  comboItemText: {
    fontSize: 14,
    color: palette.text,
  },

  /* ROW FECHA/HORA PLAZO */
  dueRow: {
    flexDirection: 'row',
    gap: spacing(1),
    marginBottom: spacing(0.5),
  },
  dueChip: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#FFF7EF',
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(1.5),
  },
  dueChipLabel: {
    fontSize: 11,
    color: palette.subtext,
    marginBottom: 2,
  },
  dueChipValue: {
    fontSize: 13,
    color: palette.text,
    fontWeight: '700',
  },

  /* FILTRO + LISTA */
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(0.5),
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
  },

  /* TARJETAS LISTA */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(1.5),
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
    gap: spacing(1),
  },
  date: { color: palette.subtext, fontSize: 12 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontWeight: '800',
    overflow: 'hidden',
    fontSize: 11,
  },

  titulo: { fontWeight: '800', color: palette.text, flex: 1 },
  curso: {
    fontSize: 12,
    color: palette.primaryDark,
    fontWeight: '700',
  },
  destinatario: {
    color: palette.subtext,
    marginTop: 2,
    fontSize: 12,
  },
  plazo: {
    marginTop: 2,
    fontSize: 12,
    color: palette.primaryDark,
    fontWeight: '700',
  },

  /* DETALLE */
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#FFD0B8',
    marginTop: spacing(1),
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1),
  },
  detailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(0.5),
    gap: spacing(1),
  },
  detailMainTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.text,
    flex: 1,
  },
  detailInfo: {
    fontSize: 13,
    color: palette.subtext,
    marginTop: 2,
  },
  detailStrong: {
    fontWeight: '700',
    color: palette.text,
  },
  detailDesc: {
    fontSize: 13,
    color: palette.subtext,
    lineHeight: 18,
    marginTop: spacing(1),
  },
  detailFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(1),
    marginTop: spacing(1.5),
  },
  detailCloseBtn: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF0E4',
  },
  detailCloseText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryDark,
  },
});
