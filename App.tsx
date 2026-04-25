import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from '@/navigation/AppNavigator';
import { AppFeedbackProvider } from '@/context/AppFeedbackContext';
import { GlobalLoadingOverlay } from '@/components/GlobalLoadingOverlay';
import { GlobalErrorBanner } from '@/components/GlobalErrorBanner';

export default function App() {
  return (
    <AppFeedbackProvider>
      <StatusBar style="dark" />
      <AppNavigator />
      <GlobalErrorBanner />
      <GlobalLoadingOverlay />
    </AppFeedbackProvider>
  );
}
