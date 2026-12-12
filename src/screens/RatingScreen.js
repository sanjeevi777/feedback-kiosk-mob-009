import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ConfirmModal from '../components/ConfirmModal';
import PrimaryButton from '../components/PrimaryButton';
import PrivacyNotice from '../components/PrivacyNotice';
import ScreenContainer from '../components/ScreenContainer';
import StarRatingInput from '../components/StarRatingInput';
import StatusBanner from '../components/StatusBanner';
import StepIndicator from '../components/StepIndicator';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { generateSubmissionToken, validateRating } from '../utils/feedbackUtils';

export default function RatingScreen({ navigation, route }) {
  const submissionToken = useMemo(
    () => route.params?.submissionToken || generateSubmissionToken(),
    [route.params?.submissionToken]
  );

  const [selectedRating, setSelectedRating] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleSelectRating = (star) => {
    setSelectedRating(star);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleContinue = () => {
    const validation = validateRating(selectedRating);
    if (!validation.isValid) {
      setValidationError(validation.error);
      return;
    }

    setValidationError(null);
    navigation.navigate('Comments', {
      rating: selectedRating,
      submissionToken,
    });
  };

  const handleCancelPress = () => {
    if (selectedRating !== null) {
      setShowCancelModal(true);
      return;
    }
    navigation.navigate('Welcome');
  };

  const handleConfirmCancel = () => {
    setShowCancelModal(false);
    setSelectedRating(null);
    setValidationError(null);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <StepIndicator
          currentStep={1}
          totalSteps={2}
          label="Overall Experience"
        />

        <View style={styles.card}>
          <Text style={styles.title}>How was your experience today?</Text>
          <Text style={styles.subtitle}>
            Tap a star rating below from 1 (Very Poor) to 5 (Excellent).
          </Text>

          <View style={styles.starsContainer}>
            <StarRatingInput
              value={selectedRating}
              onChange={handleSelectRating}
            />
          </View>

          {validationError ? (
            <View style={styles.bannerSpacing}>
              <StatusBanner
                type="error"
                message={validationError}
                testID="rating-validation-error"
              />
            </View>
          ) : null}

          <View style={styles.actions}>
            <PrimaryButton
              label="Continue to Comments"
              iconName="arrow-forward"
              iconPosition="right"
              onPress={handleContinue}
              testID="continue-to-comments-button"
            />
            <PrimaryButton
              label="Cancel"
              variant="outline"
              iconName="close-circle-outline"
              onPress={handleCancelPress}
              testID="cancel-rating-button"
            />
          </View>
        </View>

        <PrivacyNotice compact />
      </View>

      <ConfirmModal
        visible={showCancelModal}
        title="Cancel Feedback?"
        message="Your selected rating will be discarded and nothing will be saved."
        confirmLabel="Discard & Exit"
        cancelLabel="Stay Here"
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
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  starsContainer: {
    marginBottom: SPACING.lg,
  },
  bannerSpacing: {
    marginBottom: SPACING.md,
  },
  actions: {
    gap: SPACING.sm,
  },
});
