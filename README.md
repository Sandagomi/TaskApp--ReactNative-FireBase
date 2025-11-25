# Task Momentum – React Native + Firebase

Task Momentum is a React Native (Expo) mobile app that helps users log daily tasks and stay motivated by tracking progress across daily, weekly, and monthly windows. Firebase Authentication secures access, while Cloud Firestore stores user tasks and completion history.

## Features

- Email/password authentication with password reset
- Task capture with title, optional description, and due date
- Daily dashboard with filters for open/completed tasks
- Motivational progress cards showing completion rate + streaks for daily/weekly/monthly windows
- Floating action button + modal for quick task entry
- Real-time sync powered by Firestore listeners

## Prerequisites

1. **Create a Firebase project:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project (or use an existing one)
   - Enable **Authentication** → Sign-in method → Email/Password
   - Enable **Cloud Firestore Database** → Create database → Start in production mode
   - **Important:** Deploy Firestore security rules (see "Setting up Firestore Security Rules" below)

2. **Get your Firebase configuration:**
   - In Firebase Console, go to Project Settings (gear icon)
   - Scroll to "Your apps" section
   - Click the web icon (`</>`) to add a web app
   - Copy the configuration values from `firebaseConfig`

3. **Configure environment variables:**
   - A `.env` file has been created in the project root with placeholder values
   - Open `.env` and replace the placeholder values with your actual Firebase credentials:
     ```bash
     EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSy...your-actual-key
     EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
     EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
     EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
     EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
     EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
     EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
     ```
   - **Important:** After updating `.env`, restart the Expo server (stop and run `npx expo start` again)

## Local development

   ```bash
   npm install
   npx expo start
   ```

You can launch the app via iOS Simulator, Android Emulator, or Expo Go. When offline, Expo may log "Skipping Expo Go version validation" — it is safe to ignore.

## Setting up Firestore Security Rules

The app requires Firestore security rules to allow authenticated users to access their own tasks. A `firestore.rules` file is included in the project root.

### Option 1: Using Firebase CLI (Recommended)

1. **Install Firebase CLI** (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Initialize Firebase in your project**:
   ```bash
   cd task-tracker-app
   firebase init firestore
   ```
   - Select your Firebase project
   - When asked about `firestore.rules`, choose **"No"** (we already have the file)
   - When asked about `firestore.indexes.json`, choose **"No"**

4. **Deploy the rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Option 2: Using Firebase Console (Manual)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Firestore Database** → **Rules** tab
4. Copy the contents of `firestore.rules` from this project
5. Paste into the rules editor
6. Click **Publish**

The rules allow authenticated users to:
- Read and write their own user profile (`/users/{userId}`)
- Create, read, update, and delete their own tasks (`/users/{userId}/tasks/{taskId}`)
- Access their own summaries (`/users/{userId}/summaries/{summaryId}`)

## Project structure

- `app/` – Expo Router entry points (auth gate + dashboard live in `index.tsx`)
- `src/context` – Auth and task providers that talk to Firebase
- `src/hooks` – Derived progress calculations
- `components/` – Reusable UI pieces such as task cards, modal, and progress summaries

## Next steps

- Add push notifications with Expo Notifications for daily reminders
- Implement server-side summaries via Cloud Functions
- Ship production builds using EAS Build
