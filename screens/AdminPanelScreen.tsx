import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { simulateRequest } from '@/services/mockApi';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminPanel'>;

export function AdminPanelScreen({}: Props) {
  const { withGlobalFeedback } = useAppFeedback();

  const refreshStats = async () => {
    await withGlobalFeedback(() => simulateRequest({ users: 42, orders: 19 }));
  };

  return (
    <ScreenLayout title="Admin Panel" subtitle="Manage products and monitor orders">
      <AppButton label="Refresh Admin Data" onPress={refreshStats} />
    </ScreenLayout>
  );
}
