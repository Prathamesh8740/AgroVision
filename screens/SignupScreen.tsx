import { useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { signup } from '@/services/auth';
import { RootStackParamList } from '@/types/navigation';
import { StyleSheet, Text } from 'react-native';
import { theme } from '@/utils/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const { loading, withGlobalFeedback } = useAppFeedback();

  const handleSignup = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) {
      const message = 'Please fill in email and password.';
      setFormError(message);
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      const message = 'Please enter a valid email address.';
      setFormError(message);
      return;
    }

    if (password.length < 6) {
      const message = 'Password must be at least 6 characters.';
      setFormError(message);
      return;
    }

    setFormError('');
    try {
      await withGlobalFeedback(() => signup(trimmedEmail, password));
      navigation.replace('Home');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed. Please try again.';
      setFormError(message);
      // Error is already surfaced by global feedback; avoid unhandled rejection.
    }
  };

  return (
    <ScreenLayout title="Create account" subtitle="Join AgroVision">
      <AppInput label="Email" value={email} onChangeText={setEmail} />
      <AppInput label="Password" value={password} secureTextEntry onChangeText={setPassword} />
      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
      <AppButton label="Sign up" onPress={handleSignup} loading={loading} />
      <AppButton label="Back to login" variant="secondary" onPress={() => navigation.goBack()} disabled={loading} />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: theme.colors.error,
    fontWeight: '500',
  },
});
