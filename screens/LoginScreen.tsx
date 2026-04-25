import { useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { login } from '@/services/auth';
import { RootStackParamList } from '@/types/navigation';
import { StyleSheet, Text } from 'react-native';
import { theme } from '@/utils/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const { loading, withGlobalFeedback } = useAppFeedback();

  const handleLogin = async () => {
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

    setFormError('');
    try {
      await withGlobalFeedback(() => login(trimmedEmail, password));
      navigation.replace('Home');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed. Please try again.';
      setFormError(message);
      // Error is already surfaced by global feedback; avoid unhandled rejection.
    }
  };

  return (
    <ScreenLayout title="AgroVision" subtitle="Login to continue">
      <AppInput label="Email" value={email} placeholder="name@example.com" onChangeText={setEmail} />
      <AppInput label="Password" value={password} secureTextEntry onChangeText={setPassword} />
      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
      <AppButton label="Login" onPress={handleLogin} loading={loading} />
      <AppButton
        label="Create account"
        variant="secondary"
        onPress={() => navigation.navigate('Signup')}
        disabled={loading}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: theme.colors.error,
    fontWeight: '500',
  },
});
