// src/screens/docente/PerfilDocente.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { palette, spacing, radius } from '../../theme/theme';
import DocenteMenu from '../../navigation/docente/DocenteMenu';
import { useAuth } from '../../context/AuthContext';

const fallbackAvatar = require('../../assets/avatar.png');

export default function PerfilDocente() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  // Datos que vienen del usuario logueado (con fallback por si falta algo)
  const displayName = user?.nombre || 'Docente de Derecho';
  const email = (user as any)?.email ?? 'sin correo';
  const materia = (user as any)?.materiaPrincipal ?? 'Derecho Procesal Civil';
  const seccion = (user as any)?.seccion ?? 'A - 2025';

  const handleLogout = () => {
    // Usa el logout del AuthContext (igual que en Estudiante)
    logout();
    // Si quieres asegurarte de volver al Welcome:
    // navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return (
    <>
      <View style={styles.container}>
        {/* Header con título y botón de menú a la derecha */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Perfil</Text>

          <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.hamburger}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* Avatar + Nombre */}
        <View style={styles.avatarWrap}>
          <Image source={fallbackAvatar} style={styles.avatar} />
          {/* Más adelante puedes navegar a EditarPerfilDocente */}
          <Pressable
            style={styles.avatarBadge}
            onPress={() => {}}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>✎</Text>
          </Pressable>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.role}>Docente de Derecho</Text>

        {/* Tarjeta de datos del docente */}
        <View style={styles.card}>
          <SectionTitle title="Información" />
          <Row icon="👤" label="Nombre" value={displayName} />
          <Separator />
          <Row icon="✉️" label="Correo institucional" value={email} />
          <Separator />
          <Row icon="📚" label="Materia principal" value={materia} />
          <Separator />
          <Row icon="🏫" label="Sección" value={seccion} />
        </View>

        {/* Tarjeta de opciones (si quieres dejarla) */}
        <View style={[styles.card, { marginTop: spacing(2) }]}>
          <SectionTitle title="Configuración" />

          <RowSimple
            icon="📝"
            label="Editar perfil"
            onPress={() => {}}
          />
          <Separator />
          <RowSimple
            icon="🔔"
            label="Notificaciones"
            onPress={() => {}}
          />
          <Separator />
          <RowSimple
            icon="🔒"
            label="Cambiar contraseña"
            onPress={() => {}}
          />
        </View>

        {/* Cerrar sesión */}
        <Pressable style={styles.signOut} onPress={handleLogout}>
          <Text style={styles.signOutIcon}>⇢</Text>
          <Text style={styles.signOutText}>Cerrar sesión</Text>
        </Pressable>
      </View>

      {/* Menú lateral del docente */}
      <DocenteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionTitleWrap}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function RowSimple({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.rowSimple,
        pressed && { backgroundColor: '#FFF7F2' },
      ]}
    >
      <View style={styles.rowIcon}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <Text style={styles.rowText}>{label}</Text>
      <Text style={styles.rowChev}>›</Text>
    </Pressable>
  );
}

function Separator() {
  return <View style={styles.sep} />;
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

  /* AVATAR */
  avatarWrap: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    marginTop: spacing(1),
    marginBottom: spacing(2),
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },

  name: {
    alignSelf: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: palette.text,
  },
  role: {
    alignSelf: 'center',
    color: palette.subtext,
    marginTop: 4,
  },

  /* TARJETA INFO */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    marginTop: spacing(3),
    paddingVertical: spacing(1),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  sectionTitleWrap: {
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1),
  },
  sectionTitle: {
    color: palette.subtext,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.4),
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3EC',
    borderWidth: 1,
    borderColor: '#F3D0C6',
    marginRight: spacing(2),
  },
  rowLabel: {
    fontSize: 12,
    color: palette.subtext,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '700',
    color: palette.text,
  },

  rowSimple: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.8),
  },
  rowText: {
    flex: 1,
    fontSize: 16,
    color: palette.text,
    fontWeight: '600',
  },
  rowChev: { color: palette.subtext, fontSize: 22 },

  sep: {
    height: 1,
    backgroundColor: '#F3E1DA',
    marginHorizontal: spacing(2),
  },

  /* CERRAR SESIÓN */
  signOut: {
    flexDirection: 'row',
    gap: spacing(1),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primaryDark,
    paddingVertical: spacing(1.6),
    borderRadius: radius.lg,
    marginTop: spacing(3),
  },
  signOutIcon: {
    color: '#fff',
    fontWeight: '900',
    transform: [{ rotate: '180deg' }],
  },
  signOutText: {
    color: '#fff',
    fontWeight: '800',
  },
});
