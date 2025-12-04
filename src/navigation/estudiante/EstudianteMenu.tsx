// src/navigation/estudiante/EstudianteMenu.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palette, spacing, radius } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const { width } = Dimensions.get('window');
const PANEL_W = Math.min(320, width * 0.84);

export default function EstudianteMenu({ visible, onClose }: Props) {
  const navigation = useNavigation<any>();
  const { logout } = useAuth(); // 👈 usamos el contexto de auth

  // 👉 panel parte FUERA por la DERECHA
  const tx = useRef(new Animated.Value(PANEL_W)).current;
  const backdrop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(tx, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(backdrop, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(tx, { toValue: PANEL_W, duration: 200, useNativeDriver: true }),
        Animated.timing(backdrop, { toValue: 0, duration: 160, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, tx, backdrop]);

  const go = (route: string) => {
    navigation.navigate(route as never);
    onClose();
  };

  // 👇 CERRAR SESIÓN REAL usando el AuthContext
  const logOut = async () => {
    try {
      // limpia lo que uses para sesión (opcional si el logout ya lo hace)
      await AsyncStorage.multiRemove([
        'IUSACAD_TOKEN',
        'IUSACAD_REFRESH',
        'IUSACAD_ME',
      ]);
    } catch (e) {
      console.warn('Error al cerrar sesión', e);
    } finally {
      // esto hace que RootNavigator se re-renderice y te mande al stack de Welcome/Login
      await logout?.();
      onClose();
    }
  };

  const items = [
    {
      label: 'Inicio',
      onPress: () => go('Home'),
      icon: <Ionicons name="home-outline" size={18} color={palette.text} />,
      bg: '#FFF3E9',
      border: '#F3D0C6',
    },
    {
      label: 'Perfil',
      onPress: () => go('Perfil'),
      icon: <Ionicons name="person-outline" size={18} color={palette.text} />,
      bg: '#EEE7FF',
      border: '#D9CCFF',
    },
    {
      label: 'Calendario',
      onPress: () => go('Calendario'),
      icon: <Ionicons name="calendar-outline" size={18} color={palette.text} />,
      bg: '#FFF3E9',
      border: '#F3D0C6',
    },
    {
      label: 'Simulador',
      onPress: () => go('Simulador'),
      icon: <MaterialCommunityIcons name="scale-balance" size={18} color={palette.text} />,
      bg: '#FFEADF',
      border: '#F3D0C6',
    },
    {
      label: 'Manual',
      onPress: () => go('Manual'),
      icon: (
        <MaterialCommunityIcons
          name="book-open-page-variant-outline"
          size={18}
          color={palette.text}
        />
      ),
      bg: '#EAF7FF',
      border: '#CDE6FF',
    },
    {
      label: 'Trámite',
      onPress: () => go('Tramites'),
      icon: (
        <MaterialCommunityIcons
          name="file-document-edit-outline"
          size={18}
          color={palette.text}
        />
      ),
      bg: '#FFF3E9',
      border: '#F3D0C6',
    },
    {
      label: 'Log out',
      onPress: logOut,
      icon: <Ionicons name="log-out-outline" size={18} color="#C44242" />,
      bg: '#FFF1F1',
      border: '#F5B9B9',
    },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop oscuro */}
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.backdrop, { opacity: backdrop }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Panel que entra desde la DERECHA y no pasa por la cámara */}
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.panel, { transform: [{ translateX: tx }] }]}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.hamburger} onPress={onClose} hitSlop={8}>
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
          <Text style={styles.header}>Menú</Text>
        </View>

        {items.map((it, idx) => (
          <MenuItem
            key={`${it.label}-${idx}`}
            label={it.label}
            icon={it.icon}
            bg={it.bg}
            border={it.border}
            onPress={it.onPress}
          />
        ))}
      </Animated.View>
    </View>
  );
}

function MenuItem({
  label,
  icon,
  bg,
  border,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  bg: string;
  border: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View style={[styles.itemIconWrap, { backgroundColor: bg, borderColor: border }]}>
        {icon}
      </View>
      <Text style={styles.itemText}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={palette.subtext} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    zIndex: 10,
  },
  panel: {
    position: 'absolute',
    right: 0,
    top: spacing(5),
    bottom: 0,
    width: PANEL_W,
    paddingTop: spacing(3),
    paddingHorizontal: spacing(3),
    backgroundColor: '#fff',
    borderTopLeftRadius: radius.xl,
    borderBottomLeftRadius: radius.xl,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: -6, height: 0 },
    elevation: 12,
    zIndex: 20,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    marginBottom: spacing(3),
  },
  hamburger: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF7F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  line: {
    width: 16,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 1.5,
    borderRadius: 2,
  },
  header: { fontSize: 20, fontWeight: '800', color: palette.text },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    paddingVertical: spacing(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F3E1DA',
  },
  itemPressed: { backgroundColor: '#FFF7F2' },
  itemIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  itemText: { flex: 1, fontSize: 16, color: palette.text, fontWeight: '600' },
});
