import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FeedbackProvider } from './src/context/FeedbackContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <FeedbackProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </FeedbackProvider>
    </SafeAreaProvider>
  );
}
