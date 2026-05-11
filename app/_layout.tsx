import { useAuthStore } from '@/store/auth-store';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';

export default function RootLayout() {
  const { isLoading, isAuthenticated, profileComplete, initializeAuth } = useAuthStore();

  useEffect(() => {
    const initialize = async () => {
      try {
        await initializeAuth();
      } catch (error) {
        console.error('Failed to initialize auth:', error);
      }
    };
    initialize();
  }, [initializeAuth]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <View style={styles.spinner}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      {!isAuthenticated ? (
        <Stack.Group>
          <Stack.Screen
            name="(auth)"
            options={{
              headerShown: false,
              animationEnabled: false,
            }}
          />
        </Stack.Group>
      ) : !profileComplete ? (
        <Stack.Group>
          <Stack.Screen
            name="profile-setup"
            options={{
              headerShown: false,
              animationEnabled: false,
            }}
          />
        </Stack.Group>
      ) : (
        <Stack.Group>
          <Stack.Screen
            name="(app)"
            options={{
              headerShown: false,
              animationEnabled: false,
            }}
          />
        </Stack.Group>
      )}
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  spinner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});