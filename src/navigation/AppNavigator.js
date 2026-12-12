import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/theme';
import CommentsScreen from '../screens/CommentsScreen';
import RatingScreen from '../screens/RatingScreen';
import SummaryDashboardScreen from '../screens/SummaryDashboardScreen';
import ThankYouScreen from '../screens/ThankYouScreen';
import WelcomeScreen from '../screens/WelcomeScreen';

const Stack = createNativeStackNavigator();

const NAVIGATION_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.textPrimary,
    border: COLORS.border,
    primary: COLORS.primary,
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={NAVIGATION_THEME}>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.surface,
          },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 17,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: COLORS.background,
          },
          animation: 'fade',
        }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{
            title: 'Feedback Kiosk',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Rating"
          component={RatingScreen}
          options={{
            title: 'Rate Your Experience',
            headerBackTitle: 'Home',
          }}
        />
        <Stack.Screen
          name="Comments"
          component={CommentsScreen}
          options={{
            title: 'Optional Comments',
            headerBackTitle: 'Rating',
          }}
        />
        <Stack.Screen
          name="ThankYou"
          component={ThankYouScreen}
          options={{
            title: 'Feedback Submitted',
            headerShown: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="SummaryDashboard"
          component={SummaryDashboardScreen}
          options={{
            title: 'Summary Dashboard',
            headerBackTitle: 'Home',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
