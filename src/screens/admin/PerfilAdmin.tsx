// src/screens/admin/PerfilAdmin.tsx
import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { palette, spacing, radius } from '../../theme/theme';

const avatarSrc = require('../../assets/avatar.png');

export default function PerfilAdmin() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Perfil administrador</Text>

      {/* Avatar + nombre */}
      <View style={styles.avatarWrap}>
        <Image source={avatarSrc} style={styles.avatar} />
      </View>
      <Text style={styles.name}>Erika (Admin)</Text>
      <Text style={styles.role}>Administrador de IUSAcademy</Text>

      {/* Tarjeta de datos */}
      <View style={styles.card}>
        <Row label="Correo" value="eri05@iusacademy.test" />
        <Separator />
        <Row label="Rol" value="Administrador" />
        <Separator />
        <Row label="Estado" value="Activo" />
      </View>

      {/* Botones simples */}
      <Pressable style={styles.btnOutlined} onPress={() => {}}>
        <Text style={styles.btnOutlinedTxt}>Editar datos</Text>
      </Pressable>

      <Pressable style={styles.btnDanger} onPress={() => {}}>
        <Text style={styles.btnDangerTxt}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
    paddingTop: spacing(3),
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.text,
    marginBottom: spacing(2),
  },
  avatarWrap: {
    alignSelf: 'center',
    width: 110,
    height: 110,
    marginBottom: spacing(1),
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
    borderWidth: 4,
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
    marginBottom: spacing(2),
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(2),
    borderWidth: 1,
    borderColor: '#F3D0C6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing(1),
  },
  rowLabel: {
    color: palette.subtext,
    fontSize: 13,
  },
  rowValue: {
    color: palette.text,
    fontWeight: '600',
  },
  sep: {
    height: 1,
    backgroundColor: '#F3E1DA',
  },
  btnOutlined: {
    marginTop: spacing(3),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.primaryDark,
    paddingVertical: spacing(1.4),
    alignItems: 'center',
  },
  btnOutlinedTxt: {
    color: palette.primaryDark,
    fontWeight: '800',
  },
  btnDanger: {
    marginTop: spacing(1),
    borderRadius: radius.lg,
    backgroundColor: '#C44242',
    paddingVertical: spacing(1.4),
    alignItems: 'center',
  },
  btnDangerTxt: {
    color: '#fff',
    fontWeight: '800',
  },
});
