import React from 'react';
import { CommonActions } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../components/PrimaryButton';
import PrivacyNotice from '../components/PrivacyNotice';
import ScreenContainer from '../components/ScreenContainer';
import StarDisplay from '../components/StarDisplay';
import StatusBanner from '../components/StatusBanner';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { getRatingLabel } from '../utils/feedbackUtils';

export default function ThankYouScreen({ navigation, route }) {
  const rating = route.params?.rating ?? 5;
  const hasComment = Boolean(route.params?.hasComment);
  const ratingLabel = getRatingLabel(rating);

  const handleReturnWelcome = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      })
    );
  };

  const handleViewDashboard = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: 'Welcome' }, { name: 'SummaryDashboard' }],
      })
    );
  };

  return (
    <ScreenContainer centered>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={44} color={COLORS.success} />
          </View>

          <Text style={styles.title} testID="thank-you-heading">
            Thank You for Your Feedback!
          </Text>
          <Text style={styles.subtitle}>
            We appreciate you taking a moment to help us improve our service.
          </Text>

          <View style={styles.bannerWrapper}>
            <StatusBanner
              type="success"
              message="Your anonymous feedback has been saved successfully."
              testID="submission-success-banner"
            />
          </View>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Recorded Response</Text>
            <View style={styles.summaryRatingRow}>
              <StarDisplay rating={rating} size={22} />
              <Text style={styles.summaryRatingText}>
                {rating} / 5 — {ratingLabel}
              </Text>
            </View>
            <Text style={styles.summaryMeta}>
              {hasComment
                ? 'Includes your optional written comment'
                : 'Rating submitted without written comment'}
            </Text>
          </View>

          <View style={styles.actions}>
            <PrimaryButton
              label="Return to Welcome Screen"
              iconName="home-outline"
              onPress={handleReturnWelcome}
              testID="return-welcome-button"
            />
            <PrimaryButton
              label="View Summary Dashboard"
              variant="secondary"
              iconName="stats-chart"
              onPress={handleViewDashboard}
              testID="thankyou-dashboard-button"
            />
          </View>
        </View>

        <PrivacyNotice compact />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: RADII.full,
    backgroundColor: COLORS.successSoft,
    borderWidth: 2,
    borderColor: COLORS.successBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.display,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  bannerWrapper: {
    width: '100%',
    marginBottom: SPACING.md,
  },
  summaryBox: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.lg,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  summaryRatingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  summaryRatingText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  summaryMeta: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: SPACING.sm,
  },
});
