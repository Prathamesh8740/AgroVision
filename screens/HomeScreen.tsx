import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MenuCard } from '@/components/MenuCard';
import { ScreenLayout } from '@/components/ScreenLayout';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <ScreenLayout title="Home" subtitle="Choose a feature to continue">
      <MenuCard title="Plant Detection" onPress={() => navigation.navigate('PlantDetection')} />
      <MenuCard title="Chatbot" onPress={() => navigation.navigate('Chatbot')} />
      <MenuCard title="Marketplace" onPress={() => navigation.navigate('Marketplace')} />
    </ScreenLayout>
  );
}
