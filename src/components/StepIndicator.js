import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function StepIndicator({ currentStep, totalSteps, label }) {
  const progress = Math.min(Math.max(currentStep / totalSteps, 0), 1);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`Step ${currentStep} of ${totalSteps}: ${label}`}
    >
      <View style={styles.headerRow}>
        <Text style={styles.stepText}>
          Step {currentStep} of {totalSteps}
        </Text>
        <Text style={styles.labelText}>{label}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  labelText: {
    ...TYPOGRAPHY.caption,
  },
  track: {
    height: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
  },
});
