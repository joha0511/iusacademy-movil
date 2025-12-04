// src/screens/auth/Login.tsx
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import { palette, spacing, radius } from '../../theme/theme';              // ✔ CORREGIDO
import BlobHeader from '../../components/BlobHeader';                // ✔ CORREGIDO
import { GhostButton } from '../../components/Button';               // ✔ CORREGIDO
import { useAuth } from '../../context/AuthContext';                 // ✔ CORREGIDO
import type { AuthStackParamList } from '../../types';               // ✔ CORREGIDO

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export default function Login() {
  const navigation = useNavigation<Nav>();
  const { login, loading } = useAuth();

  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [focusField, setFocusField] = useState<'user' | 'pass' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => user.length > 2 && password.length >= 4 && !loading,
    [user, password, loading]
  );

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setError(null);
    try {
      await login(user.trim(), password);
    } catch {
      setError('Usuario o contraseña incorrectos');
    }
  };

  const handleBack = () => navigation.goBack();

  return (
    <View style={styles.screen}>
      <BlobHeader height={280} mainColor={palette.black} accentColor={palette.primary} />

      <View style={styles.headerTitleWrap}>
        <Text style={styles.headerTitle}>Login</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.fieldBlock}>
          <Text style={styles.label}>User</Text>
          <TextInput
            placeholder="eri05 / cris05 / joha05"
            placeholderTextColor="#B6A7A1"
            value={user}
            autoCapitalize="none"
            onChangeText={setUser}
            onFocus={() => setFocusField('user')}
            onBlur={() => setFocusField(null)}
            style={[
              styles.inputUnderline,
              focusField === 'user' && styles.inputUnderlineActive,
            ]}
          />
        </View>

        <View style={[styles.fieldBlock, { marginTop: spacing(2) }]}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            placeholder="1234"
            placeholderTextColor="#B6A7A1"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onFocus={() => setFocusField('pass')}
            onBlur={() => setFocusField(null)}
            style={[
              styles.inputUnderline,
              focusField === 'pass' && styles.inputUnderlineActive,
            ]}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handleSubmit}
          disabled={!canSubmit}
          style={[
            styles.cta,
            !canSubmit ? styles.ctaDisabled : styles.ctaEnabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text
              style={[
                styles.ctaText,
                !canSubmit && styles.ctaTextDisabled,
              ]}
            >
              Login
            </Text>
          )}
        </TouchableOpacity>

        <View style={{ marginTop: spacing(2) }}>
          <GhostButton label="Volver" onPress={handleBack} />
        </View>
      </View>
    </View>
  );
}

const CARD_SIDE = 22;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.bg },

  headerTitleWrap: {
    position: 'absolute',
    top: 104,
    left: CARD_SIDE + 6,
    right: CARD_SIDE,
  },
  headerTitle: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.2,
  },

  card: {
    backgroundColor: palette.card,
    marginHorizontal: CARD_SIDE,
    marginTop: 200,
    borderRadius: radius.xl,
    padding: spacing(3),
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F2E6E1',
  },

  fieldBlock: {},
  label: { fontSize: 13, color: '#9B8E89', marginBottom: spacing(0.5) },

  inputUnderline: {
    borderBottomWidth: 1,
    borderBottomColor: '#E9D7D0',
    paddingVertical: spacing(1.25),
    fontSize: 16,
    color: palette.text,
  },
  inputUnderlineActive: {
    borderBottomColor: palette.primary,
  },

  errorText: {
    marginTop: spacing(1.5),
    color: '#C44242',
    fontSize: 13,
    fontWeight: '600',
  },

  cta: {
    marginTop: spacing(4),
    borderRadius: 999,
    paddingVertical: spacing(1.75),
    alignItems: 'center',
  },
  ctaEnabled: {
    backgroundColor: palette.primary,
    shadowColor: palette.primary,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  ctaDisabled: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#F6C7B3',
  },

  ctaText: {
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
    color: '#fff',
  },
  ctaTextDisabled: { color: '#EA8F66' },
});
