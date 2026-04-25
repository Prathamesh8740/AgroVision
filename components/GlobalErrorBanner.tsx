import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { theme } from '@/utils/theme';

export function GlobalErrorBanner() {
  const { error, clearError } = useAppFeedback();
  if (!error) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.message}>{error}</Text>
      <Pressable onPress={clearError}>
        <Text style={styles.dismiss}>Dismiss</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 54,
    left: 12,
    right: 12,
    zIndex: 100,
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  message: {
    flex: 1,
    color: theme.colors.error,
    fontWeight: '500',
  },
  dismiss: {
    color: theme.colors.error,
    fontWeight: '700',
  },
});
