import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';

const BAR_COLORS = {
  5: '#059669',
  4: '#10B981',
  3: '#F59E0B',
  2: '#F97316',
  1: '#DC2626',
};

export default function RatingDistributionCard({ distribution }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Rating Distribution</Text>
      <Text style={styles.subtitle}>Breakdown of all anonymous ratings by star level</Text>

      <View style={styles.rows}>
        {distribution.map((row) => (
          <View
            key={row.star}
            style={styles.row}
            accessible
            accessibilityLabel={`${row.star} stars: ${row.count} responses, ${row.percentage} percent`}
          >
            <View style={styles.starLabel}>
              <Text style={styles.starNumber}>{row.star}</Text>
              <Ionicons name="star" size={14} color={COLORS.starFilled} />
            </View>

            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${row.percentage}%`,
                    backgroundColor: BAR_COLORS[row.star] || COLORS.primary,
                  },
                ]}
              />
            </View>

            <Text style={styles.countText}>
              {row.count} ({row.percentage}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  rows: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  starLabel: {
    width: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceSubtle,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  countText: {
    width: 72,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
