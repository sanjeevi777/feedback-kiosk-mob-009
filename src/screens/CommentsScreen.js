import React, { useRef, useState } from 'react';
import { CommonActions } from '@react-navigation/native';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import ConfirmModal from '../components/ConfirmModal';
import PrimaryButton from '../components/PrimaryButton';
import PrivacyNotice from '../components/PrivacyNotice';
import ScreenContainer from '../components/ScreenContainer';
import StarDisplay from '../components/StarDisplay';
import StatusBanner from '../components/StatusBanner';
import StepIndicator from '../components/StepIndicator';
import { MAX_COMMENT_LENGTH } from '../constants/ratings';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useFeedback } from '../context/FeedbackContext';
import { DUPLICATE_SUBMISSION_ERROR } from '../storage/feedbackStorage';
import {
  getRatingLabel,
  validateComment,
  validateRating,
} from '../utils/feedbackUtils';

export default function CommentsScreen({ navigation, route }) {
  const rating = route.params?.rating ?? null;
  const submissionToken = route.params?.submissionToken;

  const { submitFeedback, isSubmitting } = useFeedback();

  const [comment, setComment] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Synchronous ref lock prevents rapid double-taps before React re-renders.
  const submitLockRef = useRef(false);

  const handleSubmit = async () => {
    if (submitLockRef.current || hasSubmitted || isSubmitting) {
      return;
    }

    const ratingCheck = validateRating(rating);
    if (!ratingCheck.isValid) {
      setErrorMessage(ratingCheck.error);
      return;
    }

    const commentCheck = validateComment(comment);
    if (!commentCheck.isValid) {
      setErrorMessage(commentCheck.error);
      return;
    }

    submitLockRef.current = true;
    setErrorMessage(null);

    try {
      const savedEntry = await submitFeedback({
        rating,
        comment: commentCheck.sanitized,
        submissionToken,
      });

      setHasSubmitted(true);

      // Reset stack to [Welcome, ThankYou] so pressing Back cannot re-enter Comments or resubmit.
      navigation.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [
            { name: 'Welcome' },
            {
              name: 'ThankYou',
              params: {
                rating: savedEntry.rating,
                hasComment: savedEntry.comment.length > 0,
                submittedAt: savedEntry.createdAt,
              },
            },
          ],
        })
      );
    } catch (error) {
      if (error?.code === DUPLICATE_SUBMISSION_ERROR) {
        setHasSubmitted(true);
        setErrorMessage('This feedback has already been submitted.');
      } else {
        setErrorMessage(
          error?.message || 'Unable to save your feedback. Please try again.'
        );
      }
      submitLockRef.current = false;
    }
  };

  const handleConfirmCancel = () => {
    setShowCancelModal(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      })
    );
  };

  const ratingLabel = getRatingLabel(rating);
  const remainingChars = MAX_COMMENT_LENGTH - comment.length;

  return (
    <ScreenContainer keyboardAware>
      <View style={styles.container}>
        <StepIndicator
          currentStep={2}
          totalSteps={2}
          label="Optional Comments"
        />

        <View style={styles.ratingSummaryCard}>
          <View style={styles.ratingSummaryLeft}>
            <Text style={styles.ratingSummaryHeading}>Selected Rating</Text>
            <View style={styles.ratingBadgeRow}>
              <StarDisplay rating={rating || 0} size={18} />
              <Text style={styles.ratingSummaryValue}>
                {rating ? `${rating} / 5 • ${ratingLabel}` : 'Not selected'}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.goBack()}
            disabled={isSubmitting || hasSubmitted}
            accessibilityRole="button"
            accessibilityLabel="Change star rating"
            style={styles.changeButton}
          >
            <Text style={styles.changeButtonText}>Change</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Anything else to share?</Text>
          <Text style={styles.subtitle}>
            Comments are completely optional. Tell us what went well or how we can
            improve your next visit.
          </Text>

          <Text style={styles.inputLabel}>Optional Comment</Text>
          <TextInput
            value={comment}
            onChangeText={(text) => {
              setComment(text);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Write your feedback here (optional)..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            maxLength={MAX_COMMENT_LENGTH}
            editable={!isSubmitting && !hasSubmitted}
            textAlignVertical="top"
            accessibilityLabel="Optional written feedback comment"
            testID="comment-input"
            style={[
              styles.textArea,
              isFocused && styles.textAreaFocused,
            ]}
          />

          <View style={styles.inputFooter}>
            <Text style={styles.privacyHint}>
              Do not enter your name, phone number, or email.
            </Text>
            <Text
              style={[
                styles.charCounter,
                remainingChars <= 30 && styles.charCounterWarn,
              ]}
            >
              {comment.length}/{MAX_COMMENT_LENGTH}
            </Text>
          </View>

          {errorMessage ? (
            <View style={styles.bannerSpacing}>
              <StatusBanner
                type="error"
                message={errorMessage}
                testID="submit-error-banner"
              />
            </View>
          ) : null}

          <View style={styles.actions}>
            <PrimaryButton
              label={isSubmitting ? 'Submitting Feedback...' : 'Submit Feedback'}
              iconName="checkmark-circle"
              loading={isSubmitting}
              disabled={isSubmitting || hasSubmitted}
              onPress={handleSubmit}
              testID="submit-feedback-button"
            />

            <View style={styles.secondaryRow}>
              <PrimaryButton
                label="Back"
                variant="outline"
                iconName="arrow-back"
                disabled={isSubmitting || hasSubmitted}
                onPress={() => navigation.goBack()}
                style={styles.halfButton}
                testID="back-to-rating-button"
              />
              <PrimaryButton
                label="Cancel"
                variant="danger"
                iconName="close-circle-outline"
                disabled={isSubmitting || hasSubmitted}
                onPress={() => setShowCancelModal(true)}
                style={styles.halfButton}
                testID="cancel-comments-button"
              />
            </View>
          </View>
        </View>

        <PrivacyNotice compact />
      </View>

      <ConfirmModal
        visible={showCancelModal}
        title="Discard Feedback?"
        message="If you cancel now, your rating and comment will not be saved."
        confirmLabel="Discard & Exit"
        cancelLabel="Keep Editing"
        onConfirm={handleConfirmCancel}
        onCancel={() => setShowCancelModal(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  ratingSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    gap: SPACING.sm,
  },
  ratingSummaryLeft: {
    flex: 1,
    gap: 4,
  },
  ratingSummaryHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  ratingBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  ratingSummaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  changeButton: {
    minHeight: 40,
    minWidth: 68,
    paddingHorizontal: 12,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  title: {
    ...TYPOGRAPHY.title,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.md,
  },
  inputLabel: {
    ...TYPOGRAPHY.bodyStrong,
    marginBottom: SPACING.sm,
  },
  textArea: {
    minHeight: 132,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.md,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textPrimary,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  textAreaFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  privacyHint: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
  charCounter: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  charCounterWarn: {
    color: COLORS.error,
  },
  bannerSpacing: {
    marginBottom: SPACING.md,
  },
  actions: {
    gap: SPACING.sm,
  },
  secondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  halfButton: {
    flexGrow: 1,
    minWidth: 120,
  },
});
