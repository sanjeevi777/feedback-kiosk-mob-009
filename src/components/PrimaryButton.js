import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

const VARIANT_STYLES = {
  primary: {
    container: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    pressed: {
      backgroundColor: COLORS.primaryPressed,
      borderColor: COLORS.primaryPressed,
    },
    text: {
      color: COLORS.textOnPrimary,
    },
    spinnerColor: COLORS.textOnPrimary,
  },
  secondary: {
    container: {
      backgroundColor: COLORS.primarySoft,
      borderColor: COLORS.primaryBorder,
    },
    pressed: {
      backgroundColor: '#DBEAFE',
      borderColor: COLORS.primaryBorder,
    },
    text: {
      color: COLORS.primary,
    },
    spinnerColor: COLORS.primary,
  },
  outline: {
    container: {
      backgroundColor: COLORS.surface,
      borderColor: COLORS.borderStrong,
    },
    pressed: {
      backgroundColor: COLORS.surfaceSubtle,
      borderColor: COLORS.borderStrong,
    },
    text: {
      color: COLORS.textPrimary,
    },
    spinnerColor: COLORS.textPrimary,
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    pressed: {
      backgroundColor: COLORS.surfaceSubtle,
      borderColor: 'transparent',
    },
    text: {
      color: COLORS.textSecondary,
    },
    spinnerColor: COLORS.textSecondary,
  },
  danger: {
    container: {
      backgroundColor: COLORS.errorSoft,
      borderColor: COLORS.errorBorder,
    },
    pressed: {
      backgroundColor: '#FEE2E2',
      borderColor: COLORS.errorBorder,
    },
    text: {
      color: COLORS.error,
    },
    spinnerColor: COLORS.error,
  },
  dangerSolid: {
    container: {
      backgroundColor: COLORS.error,
      borderColor: COLORS.error,
    },
    pressed: {
      backgroundColor: COLORS.errorPressed,
      borderColor: COLORS.errorPressed,
    },
    text: {
      color: COLORS.textOnPrimary,
    },
    spinnerColor: COLORS.textOnPrimary,
  },
};

export default function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  iconName,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
  testID,
}) {
  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        palette.container,
        pressed && !isDisabled && palette.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.content}>
          <ActivityIndicator size="small" color={palette.spinnerColor} />
          <Text style={[styles.label, palette.text]}>{label}</Text>
        </View>
      ) : (
        <View style={styles.content}>
          {iconName && iconPosition === 'left' ? (
            <Ionicons name={iconName} size={20} color={palette.text.color} />
          ) : null}
          <Text style={[styles.label, palette.text]} numberOfLines={2}>
            {label}
          </Text>
          {iconName && iconPosition === 'right' ? (
            <Ionicons name={iconName} size={20} color={palette.text.color} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: LAYOUT.minTouchTarget + 4,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  label: {
    ...TYPOGRAPHY.button,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
});
