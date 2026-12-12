import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../components/ConfirmModal';
import PrimaryButton from '../components/PrimaryButton';
import PrivacyNotice from '../components/PrivacyNotice';
import RatingDistributionCard from '../components/RatingDistributionCard';
import ScreenContainer from '../components/ScreenContainer';
import StarDisplay from '../components/StarDisplay';
import StatusBanner from '../components/StatusBanner';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useFeedback } from '../context/FeedbackContext';
import {
  formatFeedbackDate,
  generateSubmissionToken,
  getRatingLabel,
} from '../utils/feedbackUtils';

export default function SummaryDashboardScreen({ navigation }) {
  const {
    entries,
    summary,
    isLoading,
    storageError,
    refreshFeedback,
    loadSampleData,
    clearAllFeedback,
  } = useFeedback();

  const [showClearModal, setShowClearModal] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const handleStartFeedback = () => {
    navigation.navigate('Rating', {
      submissionToken: generateSubmissionToken(),
    });
  };

  const handleReturnWelcome = () => {
    navigation.navigate('Welcome');
  };

  const handleLoadSample = async () => {
    setActionBusy(true);
    try {
      await loadSampleData();
    } catch {
      // Error is surfaced through storageError in FeedbackContext.
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmClear = async () => {
    setShowClearModal(false);
    setActionBusy(true);
    try {
      await clearAllFeedback();
    } catch {
      // Error is surfaced through storageError in FeedbackContext.
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Feedback Summary</Text>
          <Text style={styles.subtitle}>
            Aggregated anonymous customer ratings stored locally on this kiosk.
          </Text>
        </View>

        {storageError ? (
          <StatusBanner
            type="error"
            message={storageError}
            actionLabel="Retry"
            onAction={refreshFeedback}
            testID="dashboard-error-banner"
          />
        ) : null}

        {isLoading ? (
          <View style={styles.stateCard} testID="dashboard-loading">
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateTitle}>Loading Feedback Summary...</Text>
            <Text style={styles.stateDescription}>
              Reading saved anonymous responses from local storage.
            </Text>
          </View>
        ) : summary.totalCount === 0 ? (
          <View style={styles.stateCard} testID="dashboard-empty-state">
            <View style={styles.emptyIconCircle}>
              <Ionicons name="stats-chart-outline" size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.stateTitle}>No Feedback Collected Yet</Text>
            <Text style={styles.stateDescription}>
              Submitted anonymous ratings and optional comments will appear here along
              with the average score and star distribution.
            </Text>

            <View style={styles.emptyActions}>
              <PrimaryButton
                label="Collect First Feedback"
                iconName="add-circle-outline"
                onPress={handleStartFeedback}
                testID="collect-first-feedback-button"
              />
              <PrimaryButton
                label="Load Sample Demo Data"
                variant="secondary"
                iconName="flask-outline"
                loading={actionBusy}
                onPress={handleLoadSample}
                testID="load-sample-data-button"
              />
              <PrimaryButton
                label="Return to Welcome Screen"
                variant="outline"
                iconName="home-outline"
                onPress={handleReturnWelcome}
                testID="empty-return-welcome-button"
              />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard} testID="metric-total-submissions">
                <Text style={styles.metricLabel}>Total Submissions</Text>
                <Text style={styles.metricValue}>{summary.totalCount}</Text>
                <Text style={styles.metricHelper}>
                  {summary.commentsCount}{' '}
                  {summary.commentsCount === 1 ? 'with comment' : 'with comments'}
                </Text>
              </View>

              <View style={styles.metricCard} testID="metric-average-rating">
                <Text style={styles.metricLabel}>Average Rating</Text>
                <View style={styles.averageRow}>
                  <Text style={styles.metricValue}>{summary.formattedAverage}</Text>
                  <Text style={styles.metricOutOf}>/ 5</Text>
                </View>
                <StarDisplay rating={summary.averageRating} size={15} />
              </View>

              <View style={styles.metricCard} testID="metric-positive-rate">
                <Text style={styles.metricLabel}>Positive (4–5★)</Text>
                <Text style={styles.metricValue}>{summary.positivePercentage}%</Text>
                <Text style={styles.metricHelper}>Satisfied visitors</Text>
              </View>
            </View>

            <RatingDistributionCard distribution={summary.distribution} />

            <View style={styles.recentCard}>
              <View style={styles.recentHeader}>
                <Text style={styles.sectionTitle}>Recent Anonymous Feedback</Text>
                <Text style={styles.recentCount}>
                  {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                </Text>
              </View>

              <View style={styles.entryList}>
                {entries.map((entry) => (
                  <View key={entry.id} style={styles.entryItem}>
                    <View style={styles.entryTopRow}>
                      <View style={styles.entryRatingGroup}>
                        <StarDisplay rating={entry.rating} size={16} />
                        <Text style={styles.entryRatingLabel}>
                          {entry.rating}/5 • {getRatingLabel(entry.rating)}
                        </Text>
                      </View>
                      <Text style={styles.entryDate}>
                        {formatFeedbackDate(entry.createdAt)}
                      </Text>
                    </View>

                    {entry.comment ? (
                      <Text style={styles.entryComment}>{entry.comment}</Text>
                    ) : (
                      <Text style={styles.entryNoComment}>
                        No written comment provided.
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.footerActions}>
              <PrimaryButton
                label="Start New Feedback"
                iconName="add-circle-outline"
                onPress={handleStartFeedback}
                testID="dashboard-new-feedback-button"
              />
              <PrimaryButton
                label="Return to Welcome Screen"
                variant="outline"
                iconName="home-outline"
                onPress={handleReturnWelcome}
                testID="dashboard-return-welcome-button"
              />
              <PrimaryButton
                label="Clear All Saved Feedback"
                variant="danger"
                iconName="trash-outline"
                loading={actionBusy}
                onPress={() => setShowClearModal(true)}
                testID="clear-all-feedback-button"
              />
            </View>
          </>
        )}

        <PrivacyNotice compact />
      </View>

      <ConfirmModal
        visible={showClearModal}
        title="Clear All Saved Feedback?"
        message="This will permanently remove all locally stored anonymous feedback entries on this device."
        confirmLabel="Clear All Data"
        cancelLabel="Cancel"
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearModal(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  header: {
    gap: 4,
  },
  title: {
    ...TYPOGRAPHY.display,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
  },
  stateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
    ...SHADOWS.card,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  stateTitle: {
    ...TYPOGRAPHY.title,
    textAlign: 'center',
  },
  stateDescription: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  emptyActions: {
    width: '100%',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  metricCard: {
    flexGrow: 1,
    flexBasis: 150,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 6,
    ...SHADOWS.card,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  averageRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  metricValue: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  metricOutOf: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  metricHelper: {
    ...TYPOGRAPHY.caption,
  },
  recentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.sectionTitle,
    flex: 1,
  },
  recentCount: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  entryList: {
    gap: SPACING.sm,
  },
  entryItem: {
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  entryTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  entryRatingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  entryRatingLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  entryDate: {
    ...TYPOGRAPHY.caption,
  },
  entryComment: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  entryNoComment: {
    ...TYPOGRAPHY.caption,
    fontStyle: 'italic',
  },
  footerActions: {
    gap: SPACING.sm,
  },
});
