# MOB-009 — Feedback Kiosk

A standalone, privacy-first **Customer Feedback Kiosk** mobile application built with **React Native**, **Expo**, **JavaScript**, **React Navigation**, and **AsyncStorage**. Designed for Android testing via Expo Go and deployable as a static web prototype without requiring any external backend.

---

## Key Features

- **5 Complete Screens**:
  1. **Welcome Screen** — Clear kiosk introduction, privacy reassurance, and entry points to submit feedback or open the summary dashboard.
  2. **Feedback Rating Screen** — Interactive 1–5 star selector with accessible touch targets, live descriptive labels (`Very Poor` to `Excellent`), missing-rating validation, and safe cancellation.
  3. **Optional Comments Screen** — Selected rating review with quick edit, optional multiline comment input with a 500-character counter, privacy reminder, cancellation guard, and duplicate-submission protection.
  4. **Thank You Screen** — Confirmation of saved anonymous feedback with summary details and navigation back to Welcome or the Summary Dashboard (stack reset prevents accidental re-submission).
  5. **Feedback Summary Dashboard** — Loading and empty states, total submissions, average rating, positive sentiment percentage (4–5★), 5-to-1 rating distribution bars, recent anonymous feedback list, optional synthetic demo data loader, and data reset with confirmation.
- **Local Persistence**: Completed responses are saved locally using `@react-native-async-storage/async-storage` and persist across app restarts.
- **Duplicate Submission Prevention**: Protected by per-session unique submission tokens, synchronous double-tap locks, AsyncStorage ID de-duplication, and post-submit navigation stack reset.
- **Privacy by Design**: Strictly anonymous. Collects **no** names, phone numbers, email addresses, or personal identifiers, and requests **zero** unnecessary device permissions (`android.permissions: []`).

---

## Screenshots

| Welcome Screen | Rating Selection | Optional Comments |
| :---: | :---: | :---: |
| ![Welcome Screen](docs/screenshots/01-welcome-screen.png) | ![Rating Screen](docs/screenshots/03-rating-screen.png) | ![Comments Screen](docs/screenshots/04-comments-screen.png) |

| Thank You Screen | Summary Dashboard (Populated) | Summary Dashboard (Empty) |
| :---: | :---: | :---: |
| ![Thank You Screen](docs/screenshots/05-thank-you-screen.png) | ![Summary Dashboard](docs/screenshots/06-summary-dashboard.png) | ![Empty Dashboard](docs/screenshots/02-empty-dashboard.png) |

---

## Technology Stack

- **Framework**: React Native (`0.86.3`) & Expo (`~57.0.34`)
- **Language**: JavaScript (ES6+)
- **Navigation**: React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`)
- **Local Storage**: `@react-native-async-storage/async-storage`
- **Icons**: `@expo/vector-icons` (`Ionicons`)
- **Web Prototype Support**: `react-native-web` + `expo export --platform web`
- **Testing**: Jest (`npm test`)

---

## Project Structure

```text
Feedback-kiosk/
├── App.js                              # Root providers (SafeAreaProvider, FeedbackProvider, AppNavigator)
├── app.json                            # Expo configuration (Android package, zero extra permissions, web Metro bundler)
├── babel.config.js                     # Babel preset configuration for Expo & Jest
├── jest.config.js                      # Jest unit test configuration
├── package.json                        # Dependencies and scripts
├── README.md                           # Setup, usage, and deployment instructions
├── IMPLEMENTATION_NOTES.md             # Architecture, functional design, privacy, and QA notes
├── docs/
│   └── screenshots/                    # Verified screenshots of major screens
├── __tests__/
│   ├── mocks/asyncStorageMock.js       # In-memory AsyncStorage mock for Jest
│   ├── feedbackUtils.test.js           # Unit tests for validation, entry creation, and summary metrics
│   └── feedbackStorage.test.js         # Unit tests for persistence, duplicate guard, and error handling
└── src/
    ├── constants/
    │   ├── ratings.js                  # Storage key, rating scale, labels, comment max length
    │   └── theme.js                    # Colors, typography, spacing, border radii, shadows, layout tokens
    ├── utils/
    │   ├── feedbackUtils.js            # Pure validation, sanitization, summary calculation, and formatting helpers
    │   └── sampleData.js               # Synthetic anonymous sample dataset for optional demo preview
    ├── storage/
    │   └── feedbackStorage.js          # AsyncStorage read/write/clear wrapper with schema filtering & error handling
    ├── context/
    │   └── FeedbackContext.js          # Shared application state, async actions, and duplicate-submission lock
    ├── components/
    │   ├── ConfirmModal.js             # Cross-platform confirmation dialog for discard/clear actions
    │   ├── PrimaryButton.js            # Accessible rounded button with variants & loading state
    │   ├── PrivacyNotice.js            # Reusable anonymous feedback reassurance banner
    │   ├── RatingDistributionCard.js   # 5-to-1 horizontal bar chart with counts and percentages
    │   ├── ScreenContainer.js          # SafeArea + ScrollView + responsive centered container
    │   ├── StarDisplay.js              # Read-only star rating indicator
    │   ├── StarRatingInput.js          # Interactive 1–5 star selector with compact small-screen scaling
    │   ├── StatusBanner.js             # Reusable error, success, and info alert banner
    │   └── StepIndicator.js            # 2-step progress indicator
    ├── navigation/
    │   └── AppNavigator.js             # React Navigation native stack configuration
    └── screens/
        ├── WelcomeScreen.js
        ├── RatingScreen.js
        ├── CommentsScreen.js
        ├── ThankYouScreen.js
        └── SummaryDashboardScreen.js
```

---

## Prerequisites

- **Node.js** v20.19+ (or v22 LTS)
- **npm** v10+
- **Expo Go** app on an Android device (or an Android Studio Emulator) for mobile testing

---

## Installation

```bash
git clone <your-repository-url>
cd Feedback-kiosk
npm install
```

---

## Running the Application

### 1. Start Expo Development Server (Android / Expo Go)

```bash
npm start
```

- **Android Device**: Install **Expo Go** from the Google Play Store and scan the QR code shown in the terminal (ensure your phone and computer are on the same network, or run `npx expo start --tunnel`).
- **Android Emulator**: Press `a` in the Expo CLI terminal or run:
  ```bash
  npm run android
  ```

### 2. Run the Web Prototype Locally

```bash
npm run web
```

### 3. Build a Deployable Static Web Prototype

```bash
npm run export:web
```

This outputs a production static bundle into `dist/` that can be deployed directly to Netlify, Vercel, GitHub Pages, or Cloudflare Pages.

---

## Running Tests & Health Checks

```bash
# Run Jest unit tests for business logic and storage persistence
npm test

# Run tests with coverage report
npm run test:coverage

# Verify Expo SDK & dependency health
npx expo-doctor
```

---

## Architecture & QA Documentation

See [IMPLEMENTATION_NOTES.md](./IMPLEMENTATION_NOTES.md) for detailed explanations of the architecture, duplicate-submission prevention strategy, privacy posture, and full QA verification results.
