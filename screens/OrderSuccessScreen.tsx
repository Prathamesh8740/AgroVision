import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderSuccess'>;

export function OrderSuccessScreen({ navigation }: Props) {
  return (
    <ScreenLayout title="Order Success" subtitle="Your order has been placed successfully">
      <AppButton label="View Order History" onPress={() => navigation.replace('OrderHistory')} />
      <AppButton label="Back to Home" variant="secondary" onPress={() => navigation.replace('Home')} />
    </ScreenLayout>
  );
}
