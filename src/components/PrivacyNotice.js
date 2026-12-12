import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function PrivacyNotice({ compact = false }) {
  return (
    <View
      style={[styles.container, compact && styles.compactContainer]}
      accessible
      accessibilityLabel="Your feedback is completely anonymous. No personal information is collected."
    >
      <Ionicons
        name="shield-checkmark"
        size={compact ? 16 : 20}
        color={COLORS.privacy}
        style={styles.icon}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.title, compact && styles.compactTitle]}>
          100% Anonymous Feedback
        </Text>
        {!compact ? (
          <Text style={styles.description}>
            We never ask for your name, phone number, email address, or any personal
            identifiers. Responses stay strictly on this device.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.privacySoft,
    borderColor: COLORS.privacyBorder,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  compactContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
  },
  icon: {
    marginTop: 1,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.privacy,
    marginBottom: 2,
  },
  compactTitle: {
    marginBottom: 0,
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    ...TYPOGRAPHY.caption,
    color: '#115E59',
    fontWeight: '400',
  },
});
