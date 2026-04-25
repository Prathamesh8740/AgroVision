import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { theme } from '@/utils/theme';

export function GlobalLoadingOverlay() {
  const { loading } = useAppFeedback();
  if (!loading) return null;

  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.text}>Loading...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  card: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  text: {
    color: theme.colors.text,
  },
});
