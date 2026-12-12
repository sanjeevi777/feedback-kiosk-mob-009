import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RATING_LABELS, RATING_SCALE } from '../constants/ratings';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function StarRatingInput({ value, onChange, disabled = false }) {
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const starSize = isCompact ? 30 : 38;
  const buttonSize = isCompact ? 50 : 60;

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.row, isCompact && styles.rowCompact]}
        accessibilityRole="radiogroup"
        accessibilityLabel="Star rating from 1 to 5"
      >
        {RATING_SCALE.map((star) => {
          const isFilled = typeof value === 'number' && star <= value;
          const isExact = value === star;
          return (
            <Pressable
              key={star}
              onPress={() => onChange(star)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityState={{ checked: isExact, disabled }}
              accessibilityLabel={`Rate ${star} out of 5 stars, ${RATING_LABELS[star]}`}
              testID={`star-button-${star}`}
              style={({ pressed }) => [
                styles.starButton,
                { width: buttonSize, height: buttonSize },
                isFilled && styles.starButtonSelected,
                pressed && !disabled && styles.starButtonPressed,
              ]}
            >
              <Ionicons
                name={isFilled ? 'star' : 'star-outline'}
                size={starSize}
                color={isFilled ? COLORS.starFilled : COLORS.starEmpty}
              />
              <Text
                style={[
                  styles.starNumber,
                  isFilled && styles.starNumberSelected,
                ]}
              >
                {star}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.feedbackLabelRow}>
        {value ? (
          <View style={styles.selectedPill}>
            <Text style={styles.selectedPillText} testID="selected-rating-label">
              {value} / 5 — {RATING_LABELS[value]}
            </Text>
          </View>
        ) : (
          <Text style={styles.promptHint}>Tap a star to select your rating</Text>
        )}
      </View>

      <View style={styles.scaleLegend}>
        <Text style={styles.legendText}>1 • Very Poor</Text>
        <Text style={styles.legendText}>5 • Excellent</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    width: '100%',
  },
  rowCompact: {
    gap: 6,
  },
  starButton: {
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  starButtonSelected: {
    borderColor: COLORS.starBorder,
    backgroundColor: COLORS.starSoft,
  },
  starButtonPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  starNumber: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 1,
  },
  starNumberSelected: {
    color: '#B45309',
  },
  feedbackLabelRow: {
    minHeight: 36,
    marginTop: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPill: {
    backgroundColor: COLORS.starSoft,
    borderColor: COLORS.starBorder,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  selectedPillText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
  },
  promptHint: {
    ...TYPOGRAPHY.caption,
  },
  scaleLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  legendText: {
    ...TYPOGRAPHY.caption,
  },
});
