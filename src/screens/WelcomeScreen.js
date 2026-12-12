import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../components/PrimaryButton';
import PrivacyNotice from '../components/PrivacyNotice';
import ScreenContainer from '../components/ScreenContainer';
import StatusBanner from '../components/StatusBanner';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useFeedback } from '../context/FeedbackContext';
import { generateSubmissionToken } from '../utils/feedbackUtils';

export default function WelcomeScreen({ navigation }) {
  const { summary, isLoading, storageError, refreshFeedback } = useFeedback();

  const handleStartFeedback = () => {
    navigation.navigate('Rating', {
      submissionToken: generateSubmissionToken(),
    });
  };

  const handleOpenDashboard = () => {
    navigation.navigate('SummaryDashboard');
  };

  const dashboardLabel =
    !isLoading && summary.totalCount > 0
      ? `View Summary Dashboard (${summary.totalCount})`
      : 'View Summary Dashboard';

  return (
    <ScreenContainer centered>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.badgeRow}>
            <View style={styles.kioskBadge}>
              <Ionicons name="tablet-portrait-outline" size={14} color={COLORS.primary} />
              <Text style={styles.kioskBadgeText}>Customer Feedback Kiosk</Text>
            </View>
          </View>

          <View style={styles.iconCircle}>
            <Ionicons name="chatbubble-ellipses" size={38} color={COLORS.primary} />
          </View>

          <Text style={styles.title}>We Value Your Feedback</Text>
          <Text style={styles.subtitle}>
            Tell us about your experience today. Your honest input helps us improve
            service quality for every visitor.
          </Text>

          <View style={styles.stepsSummary}>
            <View style={styles.stepChip}>
              <Ionicons name="star" size={16} color={COLORS.starFilled} />
              <Text style={styles.stepChipText}>1. Rate 1–5 Stars</Text>
            </View>
            <View style={styles.stepChip}>
              <Ionicons name="create-outline" size={16} color={COLORS.primary} />
              <Text style={styles.stepChipText}>2. Optional Comment</Text>
            </View>
          </View>

          {storageError ? (
            <View style={styles.bannerSpacing}>
              <StatusBanner
                type="error"
                message={storageError}
                actionLabel="Retry Loading"
                onAction={refreshFeedback}
              />
            </View>
          ) : null}

          <View style={styles.actions}>
            <PrimaryButton
              label="Start Feedback"
              iconName="arrow-forward"
              iconPosition="right"
              onPress={handleStartFeedback}
              testID="start-feedback-button"
            />
            <PrimaryButton
              label={dashboardLabel}
              variant="secondary"
              iconName="stats-chart"
              onPress={handleOpenDashboard}
              testID="view-dashboard-button"
            />
          </View>
        </View>

        <PrivacyNotice />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  badgeRow: {
    marginBottom: SPACING.md,
  },
  kioskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  kioskBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.display,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  stepsSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  stepChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  stepChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  bannerSpacing: {
    width: '100%',
    marginBottom: SPACING.md,
  },
  actions: {
    width: '100%',
    gap: SPACING.sm,
  },
});
