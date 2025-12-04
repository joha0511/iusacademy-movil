// src/screens/docente/CasosDocente.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { palette, spacing, radius } from '../../theme/theme';
import DocenteMenu from '../../navigation/docente/DocenteMenu';

type Documento = {
  name: string;
  uri: string;
};

type CategoriaProceso = 'Monitorio' | 'Ejecutivo' | 'Familia' | 'Desalojo' | 'Otro';

type ProcesoCivil = {
  id: string;
  titulo: string;
  descripcion: string;
  documentos: Documento[];
  categoria: CategoriaProceso;
};

const CATEGORIAS: CategoriaProceso[] = [
  'Monitorio',
  'Ejecutivo',
  'Familia',
  'Desalojo',
  'Otro',
];

type Filtro = 'Todos' | CategoriaProceso;

export default function CasosDocente() {
  const [showMenu, setShowMenu] = useState(false);

  // --- formulario ---
  const [mostrarForm, setMostrarForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaForm, setCategoriaForm] = useState<CategoriaProceso>('Monitorio');
  const [documentos, setDocumentos] = useState<Documento[]>([]);

  // --- lista de procesos civiles ---
  const [procesos, setProcesos] = useState<ProcesoCivil[]>([
    {
      id: 'P-001',
      titulo: 'Proceso monitorio por cobro de alquileres',
      descripcion:
        'Demanda monitoria por incumplimiento de pago de alquiler en inmueble urbano.',
      documentos: [],
      categoria: 'Monitorio',
    },
    {
      id: 'P-002',
      titulo: 'Proceso ejecutivo por pagaré',
      descripcion: 'Ejecución de título valor por incumplimiento de pagaré.',
      documentos: [],
      categoria: 'Ejecutivo',
    },
    {
      id: 'P-003',
      titulo: 'Proceso de divorcio por causal',
      descripcion:
        'Divorcio contencioso con petición de guarda de hijos y asistencia familiar.',
      documentos: [],
      categoria: 'Familia',
    },
    {
      id: 'P-004',
      titulo: 'Proceso de asistencia familiar',
      descripcion:
        'Fijación y aumento de asistencia familiar para hijos menores.',
      documentos: [],
      categoria: 'Familia',
    },
    {
      id: 'P-005',
      titulo: 'Proceso de desalojo de inquilino',
      descripcion:
        'Desalojo por vencimiento de contrato y negativa de entrega del bien.',
      documentos: [],
      categoria: 'Desalojo',
    },
  ]);

  // --- filtro y detalle ---
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [selectedProceso, setSelectedProceso] = useState<ProcesoCivil | null>(null);

  const procesosFiltrados = procesos.filter((p) =>
    filtro === 'Todos' ? true : p.categoria === filtro
  );

  const top5 = procesos.slice(0, 5);

  // ---------- acciones ----------
  const resetForm = () => {
    setTitulo('');
    setDescripcion('');
    setCategoriaForm('Monitorio');
    setDocumentos([]);
  };

  const crearProceso = () => {
    if (!titulo.trim() || !descripcion.trim()) return;

    const nuevo: ProcesoCivil = {
      id: `P-${Date.now()}`,
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      documentos,
      categoria: categoriaForm,
    };

    setProcesos((prev) => [nuevo, ...prev]);
    resetForm();
    setMostrarForm(false);
  };

  const eliminarProceso = (id: string) => {
    setProcesos((prev) => prev.filter((p) => p.id !== id));
    if (selectedProceso?.id === id) {
      setSelectedProceso(null);
    }
  };

  const seleccionarDocumentos = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const nuevosDocs: Documento[] = result.assets.map((asset) => ({
        name: asset.name ?? 'Documento',
        uri: asset.uri,
      }));

      setDocumentos((prev) => [...prev, ...nuevosDocs]);
    } catch (err) {
      console.log('Error al seleccionar documentos:', err);
    }
  };

  return (
    <>
      <View style={styles.container}>
        {/* HEADER SIMPLE */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Procesos civiles</Text>
            <Text style={styles.headerSubtitle}>
              Gestión de procesos del área civil para tus clases.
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
          contentContainerStyle={{ paddingBottom: spacing(6) }}
        >
          {/* TOP 5 PROCESOS CIVILES */}
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>🏛️ Top 5 procesos civiles</Text>
            <Text style={styles.cardSubtitle}>
              Procesos más utilizados en tus clases de derecho civil.
            </Text>

            {top5.map((p, i) => (
              <View key={p.id} style={styles.topItem}>
                <View style={styles.rankCircle}>
                  <Text style={styles.rankText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.topTitle}>{p.titulo}</Text>
                  <Text style={styles.topDesc} numberOfLines={2}>
                    {p.descripcion}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* BOTÓN PARA MOSTRAR FORMULARIO */}
          {!mostrarForm && (
            <Pressable
              style={styles.newProcessBtn}
              onPress={() => setMostrarForm(true)}
            >
              <Text style={styles.newProcessText}>
                + Crear nuevo proceso civil
              </Text>
            </Pressable>
          )}

          {/* FORMULARIO CREAR PROCESO CIVIL */}
          {mostrarForm && (
            <View style={styles.card}>
              <Text style={styles.formTitle}>Nuevo proceso civil</Text>

              <Text style={styles.label}>Título del proceso</Text>
              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ej. Proceso monitorio por cobro de alquileres"
                placeholderTextColor={palette.subtext}
                style={styles.input}
              />

              <Text style={styles.label}>Descripción</Text>
              <TextInput
                value={descripcion}
                onChangeText={setDescripcion}
                placeholder="Describe brevemente el objeto del proceso civil..."
                placeholderTextColor={palette.subtext}
                style={[styles.input, styles.textArea]}
                multiline
              />

              <Text style={styles.label}>Tipo de proceso civil</Text>
              <View style={styles.pillsRow}>
                {CATEGORIAS.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setCategoriaForm(cat)}
                    style={[
                      styles.pill,
                      categoriaForm === cat && styles.pillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        categoriaForm === cat && styles.pillTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Documentos (opcional)</Text>
              <Pressable
                style={styles.uploadBtn}
                onPress={seleccionarDocumentos}
              >
                <Text style={styles.uploadText}>📎 Subir documentos</Text>
              </Pressable>

              {documentos.length > 0 && (
                <View style={styles.docsList}>
                  {documentos.map((doc, idx) => (
                    <Text key={idx} style={styles.docItem}>
                      • {doc.name}
                    </Text>
                  ))}
                </View>
              )}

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
                  onPress={crearProceso}
                >
                  <Text style={styles.saveText}>Guardar proceso</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* FILTRO */}
          <View style={styles.filterRow}>
            <Text style={styles.subtitle}>Procesos registrados</Text>
          </View>
          <View style={styles.pillsRow}>
            {(['Todos', ...CATEGORIAS] as Filtro[]).map((f) => (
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

          {/* LISTA DE PROCESOS CIVILES */}
          <FlatList
            data={procesosFiltrados}
            scrollEnabled={false}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <Pressable
                style={styles.item}
                onPress={() => setSelectedProceso(item)}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemTitle}>{item.titulo}</Text>
                    <View style={styles.badgeCategoria}>
                      <Text style={styles.badgeText}>{item.categoria}</Text>
                    </View>
                  </View>

                  <Text style={styles.itemDesc} numberOfLines={3}>
                    {item.descripcion}
                  </Text>

                  {item.documentos.length > 0 && (
                    <Text style={styles.docsTag}>
                      📎 {item.documentos.length} documento(s) adjunto(s)
                    </Text>
                  )}
                </View>

                <Pressable
                  onPress={() => eliminarProceso(item.id)}
                  style={styles.delBtn}
                >
                  <Text style={{ color: '#C43C3C', fontWeight: '800' }}>
                    Eliminar
                  </Text>
                </Pressable>
              </Pressable>
            )}
          />

          {/* DETALLE DEL PROCESO SELECCIONADO */}
          {selectedProceso && (
            <View style={styles.detailCard}>
              <Text style={styles.detailTitle}>Detalle del proceso</Text>

              <View style={styles.detailHeaderRow}>
                <Text style={styles.detailMainTitle}>
                  {selectedProceso.titulo}
                </Text>
                <View style={styles.badgeCategoriaStrong}>
                  <Text style={styles.badgeTextStrong}>
                    {selectedProceso.categoria}
                  </Text>
                </View>
              </View>

              <Text style={styles.detailDesc}>{selectedProceso.descripcion}</Text>

              {selectedProceso.documentos.length > 0 && (
                <>
                  <Text style={styles.detailDocsTitle}>Documentos adjuntos</Text>
                  {selectedProceso.documentos.map((doc, idx) => (
                    <Text key={idx} style={styles.detailDocItem}>
                      • {doc.name}
                    </Text>
                  ))}
                </>
              )}

              <View style={styles.detailFooterRow}>
                <Pressable
                  onPress={() => setSelectedProceso(null)}
                  style={styles.detailCloseBtn}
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
  headerSubtitle: {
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

  /* TOP 5 */
  cardTop: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2.5),
    borderWidth: 1,
    borderColor: '#FFD0B8',
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
    marginBottom: spacing(2),
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(0.5),
  },
  cardSubtitle: {
    fontSize: 12,
    color: palette.subtext,
    marginBottom: spacing(1.5),
  },
  topItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(1),
    marginBottom: spacing(0.5),
    borderRadius: radius.lg,
  },
  rankCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing(2),
  },
  rankText: {
    color: '#fff',
    fontWeight: '900',
  },
  topTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  topDesc: {
    color: palette.subtext,
    fontSize: 12,
  },

  /* BOTÓN CREAR PROCESO */
  newProcessBtn: {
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
  newProcessText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  /* FORMULARIO */
  card: {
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

  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing(1),
    marginTop: spacing(1),
    marginBottom: spacing(1),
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

  uploadBtn: {
    marginTop: spacing(0.5),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.primary,
    paddingVertical: spacing(1),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7EF',
  },
  uploadText: {
    color: palette.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
  docsList: {
    marginTop: spacing(1),
  },
  docItem: {
    fontSize: 12,
    color: palette.subtext,
    marginBottom: 2,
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
  cancelBtn: {
    backgroundColor: '#FFF2F2',
  },
  saveBtn: {
    backgroundColor: palette.primaryDark,
  },
  cancelText: {
    color: '#C43C3C',
    fontWeight: '700',
  },
  saveText: {
    color: '#fff',
    fontWeight: '800',
  },

  /* FILTRO + LISTA */
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(0.5),
    marginTop: spacing(1),
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
  },

  item: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    marginBottom: spacing(2),
    borderWidth: 1,
    borderColor: '#FFD0B8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    shadowColor: '#FF9F6A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: spacing(1),
  },
  itemTitle: {
    color: palette.text,
    fontWeight: '800',
    flex: 1,
  },
  itemDesc: {
    color: palette.subtext,
    fontSize: 12,
    marginBottom: 4,
  },
  docsTag: {
    fontSize: 12,
    color: palette.primaryDark,
    marginTop: 2,
  },

  badgeCategoria: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#FFF0E4',
  },
  badgeText: {
    fontSize: 11,
    color: palette.primaryDark,
    fontWeight: '700',
  },

  delBtn: {
    backgroundColor: '#FFECEC',
    borderWidth: 1,
    borderColor: '#F5B9B9',
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 6,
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
    gap: spacing(1),
    marginBottom: spacing(0.5),
  },
  detailMainTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.text,
    flex: 1,
  },
  badgeCategoriaStrong: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: palette.primary,
  },
  badgeTextStrong: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '800',
  },
  detailDesc: {
    fontSize: 13,
    color: palette.subtext,
    lineHeight: 18,
    marginTop: 4,
  },
  detailDocsTitle: {
    marginTop: spacing(1.5),
    fontSize: 13,
    fontWeight: '700',
    color: palette.text,
  },
  detailDocItem: {
    fontSize: 12,
    color: palette.subtext,
    marginTop: 2,
  },
  detailFooterRow: {
    alignItems: 'flex-end',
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
