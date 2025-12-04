// src/navigation/admin/AdminMenu.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { palette, spacing, radius } from '../../theme/theme';
import type { AdminStackParamList } from '../../types';
import { useAuth } from '../../context/AuthContext';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const { width } = Dimensions.get('window');
const PANEL_W = Math.min(320, width * 0.84);

export default function AdminMenu({ visible, onClose }: Props) {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();

  // animaciones
  const tx = useRef(new Animated.Value(PANEL_W)).current;
  const backdrop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(tx, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(backdrop, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(tx, {
          toValue: PANEL_W,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdrop, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, tx, backdrop]);

  const go = (route: keyof AdminStackParamList) => {
    navigation.navigate(route as never);
    onClose();
  };

  const logOut = async () => {
    try {
      await logout(); // limpia auth (igual que en DocenteMenu)
    } catch (e) {
      console.warn('Error al cerrar sesión admin', e);
    } finally {
      onClose();
      // RootNavigator mostrará Welcome/Login al ver user = null
    }
  };

  const items = [
    {
      label: 'Inicio',
      onPress: () => go('InicioAdmin'),
      icon: (
        <Ionicons name="home-outline" size={18} color={palette.text} />
      ),
      bg: '#FFF3E9',
      border: '#F3D0C6',
    },
    {
      label: 'Crear usuario',
      onPress: () => go('CrearUsuario'),
      icon: (
        <MaterialCommunityIcons
          name="account-plus-outline"
          size={18}
          color={palette.text}
        />
      ),
      bg: '#EAF7FF',
      border: '#CDE6FF',
    },
    {
      label: 'Perfil',
      onPress: () => go('PerfilAdmin'),
      icon: (
        <Ionicons
          name="person-outline"
          size={18}
          color={palette.text}
        />
      ),
      bg: '#EEE7FF',
      border: '#D9CCFF',
    },
    {
      label: 'Log out',
      onPress: logOut,
      icon: (
        <Ionicons
          name="log-out-outline"
          size={18}
          color="#C44242"
        />
      ),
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

      {/* Panel que entra desde la DERECHA */}
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.panel, { transform: [{ translateX: tx }] }]}
      >
        <View style={styles.headerRow}>
          <Pressable
            style={styles.hamburger}
            onPress={onClose}
            hitSlop={8}
          >
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
          <Text style={styles.header}>Menú admin</Text>
        </View>

        {items.map((it, idx) => (
          <MenuItem key={`${it.label}-${idx}`} {...it} />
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
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        pressed && styles.itemPressed,
      ]}
    >
      <View
        style={[
          styles.itemIconWrap,
          { backgroundColor: bg, borderColor: border },
        ]}
      >
        {icon}
      </View>
      <Text style={styles.itemText}>{label}</Text>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={palette.subtext}
      />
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
    top: spacing(5), // 👈 mismo hueco superior que DocenteMenu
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
  header: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.text,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    paddingVertical: spacing(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F3E1DA',
  },
  itemPressed: {
    backgroundColor: '#FFF7F2',
  },
  itemIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  itemText: {
    flex: 1,
    fontSize: 16,
    color: palette.text,
    fontWeight: '600',
  },
});

export {};
