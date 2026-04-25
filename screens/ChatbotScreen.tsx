import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useAppFeedback } from '@/context/AppFeedbackContext';
import { simulateRequest } from '@/services/mockApi';
import { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Chatbot'>;

export function ChatbotScreen({}: Props) {
  const { withGlobalFeedback } = useAppFeedback();

  const askAssistant = async () => {
    await withGlobalFeedback(() => simulateRequest({ answer: 'Water your crop every morning.' }));
  };

  return (
    <ScreenLayout title="Chatbot" subtitle="Ask farming and crop care questions">
      <AppButton label="Ask a sample question" onPress={askAssistant} />
    </ScreenLayout>
  );
}
