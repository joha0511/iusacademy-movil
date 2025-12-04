// src/screens/estudiante/Perfil.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { palette, spacing, radius } from '../../theme/theme';
import type { EstudianteStackParamList } from '../../types';
import { useAuth } from '../../context/AuthContext';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

const fallbackAvatar = require('../../assets/avatar.png');

type Nav = NativeStackNavigationProp<EstudianteStackParamList, 'Perfil'>;

export default function Perfil() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const { user, logout } = useAuth();

  const [showMenu, setShowMenu] = useState(false);

  // Foto que puede llegar desde EditProfile
  const [avatarUri, setAvatarUri] = useState<string | undefined>(route.params?.avatarUri);
  useEffect(() => {
    if (route.params?.avatarUri) setAvatarUri(route.params.avatarUri);
  }, [route.params?.avatarUri]);

  const displayName = user?.nombre || 'Estudiante de Derecho';

  return (
    <>
      <View style={styles.container}>
        {/* Header con título y botón de menú a la derecha */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Perfil</Text>

          <Pressable onPress={() => setShowMenu(true)} style={styles.hamburger}>
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* Avatar + Nombre */}
        <View style={styles.avatarWrap}>
          <Image
            source={avatarUri ? { uri: avatarUri } : fallbackAvatar}
            style={styles.avatar}
          />
          <Pressable
            style={styles.avatarBadge}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>✎</Text>
          </Pressable>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.role}>Estudiante de Derecho</Text>

        {/* Tarjeta de opciones */}
        <View style={styles.card}>
          <SectionTitle title="Configuración" />
          <Row icon="📝" label="Editar perfil" onPress={() => navigation.navigate('EditProfile')} />
          <Separator />
          <Row icon="🔔" label="Notificaciones" onPress={() => {}} />
          <Separator />
          <Row icon="🔒" label="Cambiar contraseña" onPress={() => {}} />
        </View>

        {/* Cerrar sesión (usa AuthContext) */}
        <Pressable style={styles.signOut} onPress={logout}>
          <Text style={styles.signOutIcon}>⇢</Text>
          <Text style={styles.signOutText}>Cerrar sesión</Text>
        </Pressable>
      </View>

      {/* Menú lateral del estudiante (sale por la derecha, igual que en Home) */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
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

function Row({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: '#FFF7F2' }]}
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
    paddingTop: spacing(5), // 👉 mismo padding top que Home
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: palette.text },

  // === Botón de menú (igual estilo que en Home) ===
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

  avatarWrap: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    marginTop: spacing(1),
    marginBottom: spacing(2),
  },
  avatar: { width: '100%', height: '100%', borderRadius: 60, borderWidth: 4, borderColor: '#fff' },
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

  name: { alignSelf: 'center', fontSize: 20, fontWeight: '800', color: palette.text },
  role: { alignSelf: 'center', color: palette.subtext, marginTop: 4 },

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
  sectionTitleWrap: { paddingHorizontal: spacing(2), paddingVertical: spacing(1) },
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
    paddingVertical: spacing(1.8),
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
  rowText: { flex: 1, fontSize: 16, color: palette.text, fontWeight: '600' },
  rowChev: { color: palette.subtext, fontSize: 22 },

  sep: { height: 1, backgroundColor: '#F3E1DA', marginHorizontal: spacing(2) },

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
  signOutIcon: { color: '#fff', fontWeight: '900', transform: [{ rotate: '180deg' }] },
  signOutText: { color: '#fff', fontWeight: '800' },
});
