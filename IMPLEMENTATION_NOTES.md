# MOB-009 — Feedback Kiosk Implementation Notes

This document summarizes the architecture, design decisions, privacy safeguards, error-handling strategy, and verification results for the **MOB-009 Feedback Kiosk** application.

---

## 1. Architecture Overview

The application is built as a standalone **Expo / React Native (JavaScript)** app with zero external backend dependencies. Code is organized into clear, testable layers under `src/`:

- **Constants (`src/constants/`)**:
  - `theme.js`: Centralized design tokens (`COLORS`, `SPACING`, `RADII`, `TYPOGRAPHY`, `SHADOWS`, `LAYOUT`) ensuring visual consistency across all five screens and reusable components.
  - `ratings.js`: Domain constants (`STORAGE_KEY`, `MIN_RATING`, `MAX_RATING`, `MAX_COMMENT_LENGTH`, `RATING_LABELS`, `DISTRIBUTION_ORDER`).
- **Pure Business Logic (`src/utils/`)**:
  - `feedbackUtils.js`: Framework-independent pure functions for rating validation, optional comment sanitization & length checks, normalized anonymous record creation, schema validation (`isValidFeedbackEntry`), summary aggregation (`calculateFeedbackSummary`), date formatting, and session token generation.
  - `sampleData.js`: Strictly anonymous synthetic dataset (`createSyntheticSampleFeedback`) available on demand from the empty dashboard for demo/evaluation purposes.
- **Persistence Layer (`src/storage/feedbackStorage.js`)**:
  - Encapsulates all `@react-native-async-storage/async-storage` operations (`loadFeedbackEntries`, `saveFeedbackEntry`, `replaceFeedbackEntries`, `clearFeedbackEntries`).
  - Supports dependency injection of the storage adapter for fast, deterministic Jest unit testing.
  - Filters out malformed records on read and throws user-friendly errors on JSON parse, read, write, or remove failures.
- **State Management (`src/context/FeedbackContext.js`)**:
  - Hydrates persisted feedback on app launch, exposes derived `summary` metrics via `useMemo`, and coordinates loading, submission, sample-data loading, reset, and storage error states across all screens.
- **Navigation (`src/navigation/AppNavigator.js`)**:
  - Uses `@react-navigation/native` and `@react-navigation/native-stack` with 5 routes: `Welcome`, `Rating`, `Comments`, `ThankYou`, and `SummaryDashboard`.
- **Reusable UI Components (`src/components/`)**:
  - `ScreenContainer`, `PrimaryButton`, `StarRatingInput`, `StarDisplay`, `StatusBanner`, `PrivacyNotice`, `StepIndicator`, `RatingDistributionCard`, and `ConfirmModal`.

---

## 2. Core Functionality & Design Decisions

### Rating Selection & Validation
- `StarRatingInput` renders 5 accessible radio buttons (`minTouchTarget >= 48dp`, scaling cleanly from `60x60` down to `50x50` on narrow screens `< 380px`).
- Attempting to proceed from `RatingScreen` without selecting a star runs `validateRating(selectedRating)` and displays an inline `StatusBanner` (`accessibilityRole="alert"`). Selecting any star clears the error immediately.

### Optional Comments & Character Limit
- `CommentsScreen` displays the selected rating with a `Change` shortcut back to `RatingScreen` while preserving the same `submissionToken`.
- Comments are optional (`""` or whitespace-only trims to `""`), capped at `500` characters (`MAX_COMMENT_LENGTH`), and validated before save.

### Safe Cancellation Without Saving
- Cancelling from `RatingScreen` (when a star has been chosen) or `CommentsScreen` opens a cross-platform `ConfirmModal` ("Discard Feedback?") instead of `Alert.alert` so behavior is identical on Android, iOS, and Web.
- Confirming cancellation resets navigation directly to `Welcome` without invoking `saveFeedbackEntry`, ensuring incomplete feedback is never persisted.

### Multi-Layer Duplicate Submission Prevention
Accidental duplicate entries are prevented at four independent layers:
1. **Unique Session Token**: Starting a feedback flow from `Welcome` or `SummaryDashboard` generates a unique `submissionToken` (`generateSubmissionToken()`).
2. **Synchronous Double-Tap Lock**: `CommentsScreen` (`submitLockRef`) and `FeedbackContext` (`activeSubmissionRef`) synchronously block concurrent taps before React re-renders.
3. **UI Disabled & Loading State**: The Submit button disables immediately and displays a loading indicator (`Submitting Feedback...`) while saving.
4. **Storage ID De-duplication & Stack Reset**: `feedbackStorage.saveFeedbackEntry` rejects any duplicate `id` with `DUPLICATE_SUBMISSION_ERROR`, and upon successful save `CommentsScreen` resets the navigation stack via `CommonActions.reset` to `[Welcome, ThankYou]` so the hardware Back button cannot return to `Comments` to resubmit.

### Summary Calculations & Persistence
- `calculateFeedbackSummary` computes:
  - Total feedback submissions (`totalCount`)
  - Count of entries with written comments (`commentsCount`)
  - Average rating (`averageRating` and 1-decimal `formattedAverage`)
  - Positive sentiment share for 4–5★ ratings (`positivePercentage`)
  - Ordered 5★ down to 1★ rating distribution with both raw counts and rounded percentages
- Data is persisted in AsyncStorage under `@feedback_kiosk:submissions_v1` and automatically reloaded on app restart.

---

## 3. Privacy & Permissions Posture

- **No Personal Data**: The data schema is strictly `{ id, rating, comment, createdAt }`. There are no fields for customer name, email, phone number, device ID, or location.
- **Clear User Communication**: `PrivacyNotice` is prominently displayed on the Welcome screen and in compact form across every flow screen, plus a helper reminder beneath the optional comment input.
- **Zero Unnecessary Device Permissions**: `app.json` explicitly configures `"android": { "permissions": [] }` and requests no camera, microphone, contacts, or location access.

---

## 4. Storage Error Handling

- All AsyncStorage calls are wrapped in `try/catch` blocks inside `src/storage/feedbackStorage.js`.
- Corrupt or non-array payloads are handled gracefully (malformed items are filtered out; invalid JSON surfaces a readable error message).
- `WelcomeScreen` and `SummaryDashboardScreen` render a `StatusBanner` with a `Retry` button whenever `storageError` is set, and `CommentsScreen` surfaces write failures inline without losing the user's typed comment.

---

## 5. Testing & Verification Summary

### Automated Unit Tests (`npm test`)
2 test suites / 20 test cases covering:
- **`__tests__/feedbackUtils.test.js`**:
  - Valid 1–5 star ratings, missing rating errors, out-of-range/non-integer rejection
  - Optional empty/whitespace comments, trimming, and 500-character limit enforcement
  - Strict anonymous record schema (zero PII keys) and token uniqueness
  - Empty dataset summary, multi-entry totals/averages/percentages/distribution, malformed entry filtering, and synthetic sample dataset validation
- **`__tests__/feedbackStorage.test.js`**:
  - Empty initial storage read
  - Saving and reloading entries across simulated app restarts (newest-first ordering)
  - Duplicate submission token rejection (`DUPLICATE_SUBMISSION_ERROR`)
  - Invalid rating guard leaving storage unmodified
  - Filtering invalid persisted entries
  - Graceful handling of corrupt JSON and storage read/write/remove failures
  - Replacing and clearing persisted entries

### End-to-End UI & Responsive QA Verification
Verified interactively against the production web bundle (`expo export --platform web`) at standard mobile (`390×844`) and small-screen (`360×640`) viewports with **0 console errors**:
- **Rating selection**: Confirmed star highlights, accessible labels, and live `"X / 5 — Label"` updates.
- **Missing rating validation**: Confirmed `"Continue to Comments"` without selection blocks navigation and displays the inline validation banner.
- **Optional comments**: Confirmed submission succeeds both with a written comment (character counter `48/500`) and with an empty comment.
- **Cancellation**: Confirmed `"Cancel"` opens the confirmation modal and `"Discard & Exit"` returns to Welcome without persisting any data.
- **Successful submission & return flow**: Confirmed Thank You confirmation banner, recorded summary, and clean navigation back to Welcome or Summary Dashboard.
- **Duplicate submission prevention**: Verified via unit tests (`DUPLICATE_SUBMISSION_ERROR`), synchronous ref lock, button disabled state, and post-submit stack reset (`CommonActions.reset`).
- **Summary calculation**: Verified totals, averages (`4.5/5` on 2 live entries; `3.8/5` on 6 demo entries), positive %, and 5-to-1 distribution bars.
- **App restart persistence**: Verified full page reload preserves saved entries and displays accurate metrics immediately on reopen.
- **Empty dashboard**: Verified `"No Feedback Collected Yet"` state both initially and after `"Clear All Saved Feedback"`.
- **Small-screen layouts (`360×640`)**: Verified zero horizontal overflow, all 5 star buttons fit in one row (`50×50px`), and all primary/secondary buttons remain unclipped and scrollable.
