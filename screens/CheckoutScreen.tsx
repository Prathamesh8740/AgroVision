import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { simulateRequest } from '@/services/mockApi';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export function CheckoutScreen({ navigation }: Props) {
  const { withGlobalFeedback } = useAppFeedback();

  const placeOrder = async () => {
    try {
      await withGlobalFeedback(() => simulateRequest({ orderId: 'AGV-2026-001' }));
      navigation.replace('OrderSuccess');
    } catch {
      // Error is already surfaced by global feedback; avoid unhandled rejection.
    }
  };

  return (
    <ScreenLayout title="Checkout" subtitle="Confirm payment and delivery details">
      <AppButton label="Place Order" onPress={placeOrder} />
    </ScreenLayout>
  );
}
