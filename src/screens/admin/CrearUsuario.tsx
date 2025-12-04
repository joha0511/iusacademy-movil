// src/screens/admin/CrearUsuario.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { palette, spacing, radius } from '../../theme/theme';
import AdminMenu from '../../navigation/admin/AdminMenu';

type Rol = 'admin' | 'docente' | 'estudiante';
type Materia =
  | 'Derecho Procesal Civil'
  | 'Derecho Digital Penal'
  | 'Derecho Corporativo Digital';

type Usuario = {
  id: string;
  usuario: string;
  password: string;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string;
  rol: Rol;
  materia: Materia;
};

const ROLES: { key: Rol; label: string }[] = [
  { key: 'admin', label: 'Admin' },
  { key: 'docente', label: 'Docente' },
  { key: 'estudiante', label: 'Estudiante' },
];

const MATERIAS: Materia[] = [
  'Derecho Procesal Civil',
  'Derecho Digital Penal',
  'Derecho Corporativo Digital',
];

export default function CrearUsuario() {
  const [showMenu, setShowMenu] = useState(false);

  // ======= FORM =======
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState<Rol>('docente');
  const [materia, setMateria] =
    useState<Materia>('Derecho Procesal Civil');

  // ======= LISTA MOCK (CRUD local) =======
  const [usuarios, setUsuarios] = useState<Usuario[]>([
    {
      id: 'U-001',
      usuario: 'admin.civil',
      password: '123456',
      nombre: 'Ana',
      apellidos: 'Gómez',
      correo: 'ana.gomez@unifranz.edu.bo',
      telefono: '+591 70000000',
      rol: 'docente',
      materia: 'Derecho Procesal Civil',
    },
  ]);

  const resetForm = () => {
    setEditingId(null);
    setUsuario('');
    setPassword('');
    setNombre('');
    setApellidos('');
    setCorreo('');
    setTelefono('');
    setRol('docente');
    setMateria('Derecho Procesal Civil');
  };

  const handleAddButton = () => {
    resetForm();
    setShowForm(true);
  };

  const validar = () => {
    if (
      !usuario.trim() ||
      !password.trim() ||
      !nombre.trim() ||
      !apellidos.trim() ||
      !correo.trim()
    ) {
      Alert.alert(
        'Campos obligatorios',
        'Usuario, contraseña, nombre, apellidos y correo son obligatorios.'
      );
      return false;
    }

    if (!correo.endsWith('@unifranz.edu.bo')) {
      Alert.alert(
        'Correo inválido',
        'El correo debe ser institucional (@unifranz.edu.bo).'
      );
      return false;
    }

    return true;
  };

  const handleGuardar = () => {
    if (!validar()) return;

    if (editingId) {
      // Actualizar
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === editingId
            ? {
                ...u,
                usuario: usuario.trim(),
                password: password.trim(),
                nombre: nombre.trim(),
                apellidos: apellidos.trim(),
                correo: correo.trim(),
                telefono: telefono.trim(),
                rol,
                materia,
              }
            : u
        )
      );
      Alert.alert('Actualizado', 'Usuario actualizado correctamente.');
    } else {
      // Crear
      const nuevo: Usuario = {
        id: `U-${Date.now()}`,
        usuario: usuario.trim(),
        password: password.trim(),
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        rol,
        materia,
      };
      setUsuarios((prev) => [nuevo, ...prev]);
      Alert.alert('Creado', 'Usuario creado correctamente.');
    }

    resetForm();
    setShowForm(false);
  };

  const handleEditar = (u: Usuario) => {
    setEditingId(u.id);
    setUsuario(u.usuario);
    setPassword(u.password);
    setNombre(u.nombre);
    setApellidos(u.apellidos);
    setCorreo(u.correo);
    setTelefono(u.telefono);
    setRol(u.rol);
    setMateria(u.materia);
    setShowForm(true);
  };

  const handleEliminar = (id: string) => {
    Alert.alert(
      'Eliminar usuario',
      '¿Seguro que deseas eliminar este usuario?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setUsuarios((prev) => prev.filter((u) => u.id !== id));
          },
        },
      ]
    );
  };

  const badgeStylesForRole = (r: Rol) => {
    switch (r) {
      case 'admin':
        return { bg: '#FFF0F0', text: '#C44242' };
      case 'docente':
        return { bg: '#FFF4E6', text: palette.primaryDark };
      case 'estudiante':
        return { bg: '#EAF7FF', text: '#245B8F' };
      default:
        return { bg: '#EEE', text: palette.text };
    }
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: spacing(4) }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Usuarios</Text>

          <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.hamburger}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* LISTA DE USUARIOS */}
        <Text style={styles.listTitle}>Usuarios registrados</Text>

        {usuarios.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Aún no hay usuarios creados. Pulsa el botón
              &nbsp;
              <Text style={{ fontWeight: '800' }}>“+ Agregar usuario”</Text>
              &nbsp; para crear el primero.
            </Text>
          </View>
        ) : (
          <FlatList
            data={usuarios}
            keyExtractor={(u) => u.id}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const roleStyles = badgeStylesForRole(item.rol);
              return (
                <View style={styles.userCard}>
                  <View style={styles.userRowTop}>
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarInitials}>
                        {item.nombre.charAt(0)}
                        {item.apellidos.charAt(0)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName}>
                        {item.nombre} {item.apellidos}
                      </Text>
                      <Text style={styles.userEmail}>
                        {item.correo}
                      </Text>

                      <View style={styles.roleRow}>
                        <View
                          style={[
                            styles.roleBadge,
                            { backgroundColor: roleStyles.bg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.roleBadgeText,
                              { color: roleStyles.text },
                            ]}
                          >
                            {item.rol.toUpperCase()}
                          </Text>
                        </View>
                        {item.rol !== 'admin' && (
                          <Text style={styles.userMateria}>
                            {item.materia}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>

                  <View style={styles.userActionsRow}>
                    <Pressable
                      style={styles.editBtn}
                      onPress={() => handleEditar(item)}
                    >
                      <MaterialCommunityIcons
                        name="pencil-outline"
                        size={16}
                        color={palette.primaryDark}
                      />
                      <Text style={styles.editTxt}>Editar</Text>
                    </Pressable>

                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => handleEliminar(item.id)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#C44242"
                      />
                      <Text style={styles.deleteTxt}>Eliminar</Text>
                    </Pressable>
                  </View>
                </View>
              );
            }}
          />
        )}

        {/* BOTÓN AGREGAR USUARIO */}
        <Pressable
          style={styles.addBtn}
          onPress={handleAddButton}
        >
          <Ionicons
            name="person-add-outline"
            size={18}
            color="#fff"
          />
          <Text style={styles.addBtnText}>Agregar usuario</Text>
        </Pressable>

        {/* FORMULARIO (solo si showForm) */}
        {showForm && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {editingId ? 'Editar usuario' : 'Nuevo usuario'}
            </Text>

            <Text style={styles.label}>Usuario</Text>
            <TextInput
              value={usuario}
              onChangeText={setUsuario}
              placeholder="ej. ana.civil"
              placeholderTextColor={palette.subtext}
              style={styles.input}
            />

            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Contraseña temporal"
              placeholderTextColor={palette.subtext}
              style={styles.input}
              secureTextEntry
            />

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Nombre"
              placeholderTextColor={palette.subtext}
              style={styles.input}
            />

            <Text style={styles.label}>Apellidos</Text>
            <TextInput
              value={apellidos}
              onChangeText={setApellidos}
              placeholder="Apellidos"
              placeholderTextColor={palette.subtext}
              style={styles.input}
            />

            <Text style={styles.label}>Correo institucional</Text>
            <TextInput
              value={correo}
              onChangeText={setCorreo}
              placeholder="nombre.apellido@unifranz.edu.bo"
              placeholderTextColor={palette.subtext}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Teléfono</Text>
            <TextInput
              value={telefono}
              onChangeText={setTelefono}
              placeholder="+591 ..."
              placeholderTextColor={palette.subtext}
              style={styles.input}
              keyboardType="phone-pad"
            />

            {/* ROL */}
            <Text style={styles.label}>Rol</Text>
            <View style={styles.chipsRow}>
              {ROLES.map((r) => (
                <Pressable
                  key={r.key}
                  onPress={() => setRol(r.key)}
                  style={[
                    styles.chip,
                    rol === r.key && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      rol === r.key && styles.chipTextActive,
                    ]}
                  >
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* MATERIA SOLO SI NO ES ADMIN */}
            {rol !== 'admin' && (
              <>
                <Text style={styles.label}>Materia</Text>
                <View style={styles.materiaBox}>
                  {MATERIAS.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setMateria(m)}
                      style={[
                        styles.materiaItem,
                        materia === m && styles.materiaItemActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.materiaText,
                          materia === m && styles.materiaTextActive,
                        ]}
                      >
                        {m}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {/* BOTONES */}
            <View style={styles.btnRow}>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => {
                  resetForm();
                  setShowForm(false);
                }}
              >
                <Text style={styles.secondaryBtnTxt}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={styles.primaryBtn}
                onPress={handleGuardar}
              >
                <Text style={styles.primaryBtnTxt}>
                  {editingId ? 'Actualizar' : 'Crear'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Menú lateral admin */}
      <AdminMenu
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
    paddingTop: spacing(5),
  },

  /* HEADER */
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

  /* LISTA */
  listTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1),
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(1.5),
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  userRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing(1),
    gap: spacing(1.5),
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF3E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  avatarInitials: {
    fontWeight: '800',
    color: palette.primaryDark,
  },
  userName: { fontWeight: '800', color: palette.text },
  userEmail: { fontSize: 12, color: palette.subtext, marginTop: 2 },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: spacing(1),
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  userMateria: {
    fontSize: 12,
    color: palette.subtext,
  },

  userActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(1),
    marginTop: spacing(0.5),
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFF4E6',
  },
  editTxt: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryDark,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFF1F1',
  },
  deleteTxt: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C44242',
  },

  emptyBox: {
    backgroundColor: '#FFF3E9',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(1.5),
  },
  emptyText: {
    fontSize: 13,
    color: palette.subtext,
  },

  /* BOTÓN AGREGAR */
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(1),
    marginTop: spacing(1),
    marginBottom: spacing(2),
    alignSelf: 'flex-start',
    backgroundColor: palette.primaryDark,
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1.1),
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },

  /* FORM CARD */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginBottom: spacing(2),
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(1),
  },
  label: {
    color: palette.subtext,
    marginBottom: 4,
    marginTop: spacing(0.5),
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.1),
    color: palette.text,
    backgroundColor: '#fff',
    marginBottom: spacing(1),
  },

  chipsRow: {
    flexDirection: 'row',
    gap: spacing(1),
    marginBottom: spacing(1),
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
  },
  chipActive: {
    backgroundColor: palette.primarySoft,
  },
  chipText: { fontSize: 13, color: palette.text, fontWeight: '600' },
  chipTextActive: { color: palette.primaryDark },

  materiaBox: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#FFF9F4',
    paddingVertical: 4,
    marginBottom: spacing(1),
  },
  materiaItem: {
    paddingHorizontal: spacing(2),
    paddingVertical: 8,
  },
  materiaItemActive: {
    backgroundColor: '#FFEADF',
  },
  materiaText: { fontSize: 13, color: palette.text },
  materiaTextActive: { fontWeight: '700', color: palette.primaryDark },

  btnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(1),
    marginTop: spacing(1),
  },
  primaryBtn: {
    backgroundColor: palette.primaryDark,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  primaryBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },
  secondaryBtn: {
    backgroundColor: '#FFF0E4',
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  secondaryBtnTxt: {
    color: palette.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
});
