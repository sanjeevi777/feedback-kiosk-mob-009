import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

const BANNER_THEMES = {
  error: {
    bg: COLORS.errorSoft,
    border: COLORS.errorBorder,
    icon: 'alert-circle',
    color: COLORS.error,
  },
  success: {
    bg: COLORS.successSoft,
    border: COLORS.successBorder,
    icon: 'checkmark-circle',
    color: COLORS.success,
  },
  info: {
    bg: COLORS.primarySoft,
    border: COLORS.primaryBorder,
    icon: 'information-circle',
    color: COLORS.primary,
  },
};

export default function StatusBanner({
  type = 'error',
  message,
  actionLabel,
  onAction,
  testID,
}) {
  if (!message) {
    return null;
  }

  const theme = BANNER_THEMES[type] || BANNER_THEMES.info;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.bg, borderColor: theme.border },
      ]}
      accessibilityRole="alert"
      testID={testID}
    >
      <Ionicons name={theme.icon} size={20} color={theme.color} style={styles.icon} />
      <View style={styles.textWrapper}>
        <Text style={[styles.message, { color: theme.color }]}>{message}</Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            style={styles.actionButton}
          >
            <Text style={[styles.actionLabel, { color: theme.color }]}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    gap: SPACING.sm,
  },
  icon: {
    marginTop: 1,
  },
  textWrapper: {
    flex: 1,
    gap: SPACING.xs,
  },
  message: {
    ...TYPOGRAPHY.body,
    fontWeight: '500',
  },
  actionButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
