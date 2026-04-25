import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Marketplace'>;

export function MarketplaceScreen({ navigation }: Props) {
  return (
    <ScreenLayout title="Marketplace" subtitle="Browse seeds, tools, and products">
      <AppButton label="Go to Cart" onPress={() => navigation.navigate('Cart')} />
    </ScreenLayout>
  );
}
