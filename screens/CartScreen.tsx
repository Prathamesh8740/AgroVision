import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export function CartScreen({ navigation }: Props) {
  return (
    <ScreenLayout title="Cart" subtitle="Review your items before checkout">
      <AppButton label="Proceed to Checkout" onPress={() => navigation.navigate('Checkout')} />
    </ScreenLayout>
  );
}
