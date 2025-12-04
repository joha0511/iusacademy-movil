// src/screens/docente/CalificarTarea.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { palette, spacing, radius } from '../../theme/theme';
import type { DocenteStackParamList } from '../../types';
import DocenteMenu from '../../navigation/docente/DocenteMenu';

type R = RouteProp<DocenteStackParamList, 'CalificarTarea'>;

type Entrega = {
  id: string;
  estudiante: string;
  archivo: string;
  estado: 'Pendiente' | 'Calificado';
  aciertos: number;
  obs: string;
};

export default function CalificarTarea() {
  const { params } = useRoute<R>();

  const [showMenu, setShowMenu] = useState(false);

  // ======================= MOCK DE ENTREGAS ===========================
  const [entregas, setEntregas] = useState<Entrega[]>([
    {
      id: 'E-001',
      estudiante: 'María S.',
      archivo: 'memorial_visacion.pdf',
      estado: 'Pendiente',
      aciertos: 0,
      obs: '',
    },
    {
      id: 'E-002',
      estudiante: 'Luis A.',
      archivo: 'minuta_cv.docx',
      estado: 'Pendiente',
      aciertos: 0,
      obs: '',
    },
    {
      id: 'E-003',
      estudiante: 'Paola Q.',
      archivo: 'protocolo_notarial.pdf',
      estado: 'Calificado',
      aciertos: 87,
      obs: 'Bien redactado, corregir forma.',
    },
  ]);

  const [filtro, setFiltro] = useState<'Todos' | 'Pendiente' | 'Calificado'>(
    'Todos'
  );

  const entregasFiltradas = useMemo(() => {
    if (filtro === 'Todos') return entregas;
    return entregas.filter((e) => e.estado === filtro);
  }, [entregas, filtro]);

  const totalPendientes = entregas.filter(
    (e) => e.estado === 'Pendiente'
  ).length;

  // ------ Entrega seleccionada ------
  const [seleccionado, setSeleccionado] = useState<Entrega | null>(null);
  const [aciertos, setAciertos] = useState('85');
  const [obs, setObs] = useState('');

  const guardar = () => {
    if (!seleccionado) return;

    const updated: Entrega[] = entregas.map((e) =>
      e.id === seleccionado.id
        ? {
            ...e,
            estado: 'Calificado',
            aciertos: Number(aciertos),
            obs,
          }
        : e
    );

    setEntregas(updated);
    Alert.alert('Guardado', `Entrega ${seleccionado.id} calificada.`);
    setSeleccionado(null);
    setAciertos('0');
    setObs('');
  };

  const handleVerDoc = () => {
    if (!seleccionado) return;
    Alert.alert(
      'Ver documento',
      `Aquí se abriría el visor para "${seleccionado.archivo}".`
    );
  };

  const handleDescargar = () => {
    if (!seleccionado) return;
    Alert.alert(
      'Descargar',
      `Aquí se descargaría el archivo "${seleccionado.archivo}" en el dispositivo.`
    );
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(3) }}
      >
        {/* HEADER con título y menú a la derecha */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            Calificar tarea {params?.id || ''}
          </Text>

          <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.hamburger}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* ======================= RESUMEN ======================= */}
        <View style={styles.summaryCard}>
          <Text style={styles.sumTitle}>Resumen de entregas</Text>

          <Text style={styles.sumText}>
            Total enviados:{' '}
            <Text style={styles.bold}>{entregas.length}</Text>
          </Text>
          <Text style={styles.sumText}>
            Pendientes:{' '}
            <Text style={styles.bold}>{totalPendientes}</Text>
          </Text>

          <View style={styles.filtersRow}>
            {(['Todos', 'Pendiente', 'Calificado'] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFiltro(f)}
                style={[
                  styles.filterBtn,
                  filtro === f && styles.filterActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterTxt,
                    filtro === f && styles.filterTxtActive,
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ======================= LISTA DE ENTREGAS ======================= */}
        <Text style={styles.sectionTitle}>Entregas de estudiantes</Text>

        {entregasFiltradas.map((e) => (
          <Pressable
            key={e.id}
            onPress={() => {
              setSeleccionado(e);
              setAciertos(e.aciertos ? String(e.aciertos) : '0');
              setObs(e.obs || '');
            }}
            style={({ pressed }) => [
              styles.item,
              seleccionado?.id === e.id && styles.itemActive,
              pressed && { opacity: 0.95 },
            ]}
          >
            <View style={styles.itemColorBar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{e.estudiante}</Text>
              <Text style={styles.itemFile}>{e.archivo}</Text>
            </View>

            <Text
              style={[
                styles.badge,
                e.estado === 'Pendiente'
                  ? styles.badgePend
                  : styles.badgeCalif,
              ]}
            >
              {e.estado}
            </Text>
          </Pressable>
        ))}

        {/* ======================= PANEL DE CALIFICACIÓN / DOCUMENTO ======================= */}
        {seleccionado && (
          <View style={styles.card}>
            <Text style={styles.detailTitle}>
              Revisar entrega de {seleccionado.estudiante}
            </Text>

            {/* Archivo / PDF visual */}
            <Text style={styles.label}>Archivo enviado</Text>
            <View style={styles.fileCard}>
              <View style={styles.fileIconCircle}>
                <Text style={{ fontSize: 22 }}>📄</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fileName}>
                  {seleccionado.archivo}
                </Text>
                <Text style={styles.fileHint}>
                  Toca un botón para visualizar o descargar el documento.
                </Text>
              </View>
            </View>

            <View style={styles.fileButtonsRow}>
              <Pressable
                style={styles.secondaryBtn}
                onPress={handleVerDoc}
              >
                <Text style={styles.secondaryBtnTxt}>
                  Ver documento
                </Text>
              </Pressable>

              <Pressable
                style={styles.primaryBtn}
                onPress={handleDescargar}
              >
                <Text style={styles.primaryBtnTxt}>Descargar</Text>
              </Pressable>
            </View>

            {/* Calificación */}
            <Text style={styles.label}>Nota</Text>
            <TextInput
              value={aciertos}
              onChangeText={setAciertos}
              keyboardType="numeric"
              style={styles.input}
              placeholder="Ej. 85"
              placeholderTextColor={palette.subtext}
            />

            <Text style={styles.label}>Observaciones</Text>
            <TextInput
              value={obs}
              onChangeText={setObs}
              multiline
              style={[styles.input, styles.textArea]}
              placeholder="Retroalimentación para el estudiante…"
              placeholderTextColor={palette.subtext}
            />

            <Pressable style={styles.btn} onPress={guardar}>
              <Text style={styles.btnTxt}>Guardar calificación</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Menú lateral docente */}
      <DocenteMenu
        visible={showMenu}
        onClose={() => setShowMenu(false)}
      />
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
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.text,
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

  /* RESUMEN */
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(2),
  },
  sumTitle: { fontSize: 16, fontWeight: '800', color: palette.text },
  sumText: { fontSize: 14, color: palette.text, marginTop: 4 },
  bold: { fontWeight: '800', color: palette.primaryDark },

  filtersRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: spacing(1.5),
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFF4EB',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  filterActive: {
    backgroundColor: palette.primarySoft,
  },
  filterTxt: { color: palette.text, fontWeight: '700' },
  filterTxtActive: { color: palette.primaryDark },

  /* LISTA */
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing(1),
    color: palette.text,
  },
  item: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    marginBottom: spacing(1),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  itemActive: {
    borderColor: palette.primaryDark,
    backgroundColor: '#FFF9F3',
  },
  itemColorBar: {
    width: 5,
    height: '100%',
    backgroundColor: palette.primary,
  },
  itemTitle: {
    fontWeight: '800',
    color: palette.text,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(1.2),
  },
  itemFile: {
    color: palette.subtext,
    paddingHorizontal: spacing(2),
    paddingBottom: spacing(1.2),
    marginTop: 2,
    fontSize: 12,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontWeight: '800',
    overflow: 'hidden',
    marginRight: spacing(2),
  },
  badgePend: {
    backgroundColor: palette.primarySoft,
    color: palette.primaryDark,
  },
  badgeCalif: {
    backgroundColor: '#E7FFE8',
    color: '#2E7D32',
  },

  /* PANEL / DETALLE */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginTop: spacing(2),
    marginBottom: spacing(3),
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1.5),
  },

  /* Archivo visual */
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing(1.4),
    borderRadius: radius.lg,
    backgroundColor: '#FFF7EF',
    borderWidth: 1,
    borderColor: '#F5C9A9',
    marginBottom: spacing(1),
  },
  fileIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE1C8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing(1.5),
  },
  fileName: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.text,
  },
  fileHint: {
    fontSize: 12,
    color: palette.subtext,
    marginTop: 2,
  },
  fileButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(1),
    marginBottom: spacing(1.5),
    marginTop: spacing(0.5),
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFF0E4',
  },
  secondaryBtnTxt: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryDark,
  },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.primaryDark,
  },
  primaryBtnTxt: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
  },

  label: {
    color: palette.subtext,
    marginBottom: 6,
    fontSize: 13,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.2),
    color: palette.text,
    backgroundColor: '#fff',
    marginBottom: spacing(1.2),
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  btn: {
    backgroundColor: palette.primaryDark,
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingVertical: spacing(1.6),
    marginTop: spacing(1),
  },
  btnTxt: { color: '#fff', fontWeight: '800' },
});
