import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderHistory'>;

export function OrderHistoryScreen({ navigation }: Props) {
  return (
    <ScreenLayout title="Order History" subtitle="Track past and current orders">
      <AppButton label="Go Home" variant="secondary" onPress={() => navigation.navigate('Home')} />
    </ScreenLayout>
  );
}
