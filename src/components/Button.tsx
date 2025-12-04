import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { palette, radius, spacing } from '../theme/theme';

type BtnProps = { label: string; onPress: () => void; disabled?: boolean };

export function PrimaryButton({ label, onPress, disabled }: BtnProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!!disabled}
      style={({ pressed }) => [
        styles.btn,
        { opacity: disabled ? 0.5 : pressed ? 0.9 : 1 },
      ]}
    >
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress }: Omit<BtnProps, 'disabled'>) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.btnGhost, { opacity: pressed ? 0.9 : 1 }]}
    >
      <Text style={styles.btnGhostText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: palette.primary,
    paddingVertical: spacing(1.75),
    borderRadius: radius.xl,
    alignItems: 'center',
    shadowColor: palette.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 5,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnGhost: {
    borderWidth: 2,
    borderColor: palette.primary,
    paddingVertical: spacing(1.5),
    borderRadius: radius.xl,
    alignItems: 'center',
  },
  btnGhostText: { color: palette.primaryDark, fontWeight: '700', fontSize: 16 },
});
