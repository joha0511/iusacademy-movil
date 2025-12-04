// src/screens/estudiante/EditProfile.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { palette, spacing, radius } from '../../theme/theme';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

const fallbackAvatar = require('../../assets/avatar.png');

export default function EditProfile() {
  const navigation = useNavigation<any>();

  const [name, setName] = useState('Erika Claros');
  const [username, setUsername] = useState('joha0511');
  const [gender, setGender] = useState<'Mujer' | 'Hombre' | 'Otro'>('Mujer');
  const [openGender, setOpenGender] = useState(false);
  const [phone, setPhone] = useState('+591 70000000');
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);

  const [showMenu, setShowMenu] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Se necesita permiso para acceder a tus fotos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const saveAndGoBack = () => {
    // Aquí podrías guardar en backend, context, etc.
    navigation.navigate('Perfil', { avatarUri });
  };

  return (
    <>
      <View style={styles.container}>
        {/* Header: back + título + menú derecha */}
        <View style={styles.headerRow}>
          <Pressable style={styles.headerButton} onPress={() => navigation.goBack()}>
            <Text style={styles.headerIcon}>‹</Text>
          </Pressable>

          <Text style={styles.title}>Editar perfil</Text>

          <Pressable onPress={() => setShowMenu(true)} style={styles.hamburger}>
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
          </Pressable>
        </View>

        {/* AVATAR */}
        <View style={styles.avatarWrap}>
          <Image
            source={avatarUri ? { uri: avatarUri } : fallbackAvatar}
            style={styles.avatar}
          />
          <Pressable style={styles.avatarBadge} onPress={pickImage}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>📷</Text>
          </Pressable>
        </View>

        {/* Formulario */}
        <View style={styles.card}>
          <Field label="Nombre">
            <TextInput value={name} onChangeText={setName} style={styles.input} />
          </Field>

          <Field label="Usuario">
            <TextInput
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              autoCapitalize="none"
            />
          </Field>

          <Field label="Género">
            <View>
              <Pressable
                style={[styles.input, styles.select]}
                onPress={() => setOpenGender((s) => !s)}
              >
                <Text style={{ color: palette.text }}>{gender}</Text>
                <Text style={{ color: palette.subtext }}>
                  {openGender ? '▴' : '▾'}
                </Text>
              </Pressable>

              {openGender && (
                <View style={styles.dropdown}>
                  {(['Mujer', 'Hombre', 'Otro'] as const).map((g) => (
                    <Pressable
                      key={g}
                      onPress={() => {
                        setGender(g);
                        setOpenGender(false);
                      }}
                      style={({ pressed }) => [
                        styles.opt,
                        pressed && { backgroundColor: '#FFF7F2' },
                      ]}
                    >
                      <Text style={{ color: palette.text }}>{g}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </Field>

          <Field label="Teléfono">
            <TextInput
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              keyboardType="phone-pad"
            />
          </Field>
        </View>

        {/* Guardar */}
        <Pressable style={styles.saveBtn} onPress={saveAndGoBack}>
          <Text style={styles.saveText}>Guardar</Text>
        </Pressable>
      </View>

      {/* Menú lateral */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing(2) }}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const AVATAR_SIZE = 120;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👈 mismo padding que Home
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },

  // botón back
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
    elevation: 2,
  },
  headerIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: palette.text,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.text,
  },

  // botón menú derecha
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
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    marginTop: spacing(1),
    marginBottom: spacing(2),
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing(3),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },

  label: { color: palette.subtext, marginBottom: 6, fontSize: 13 },

  input: {
    borderWidth: 1,
    borderColor: '#F3D0C6',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.4),
    color: palette.text,
    backgroundColor: '#fff',
  },

  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dropdown: {
    marginTop: 6,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F3D0C6',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },

  opt: {
    paddingVertical: spacing(1.2),
    paddingHorizontal: spacing(2),
  },

  saveBtn: {
    marginTop: spacing(3),
    backgroundColor: palette.primaryDark,
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingVertical: spacing(1.8),
  },

  saveText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
});
