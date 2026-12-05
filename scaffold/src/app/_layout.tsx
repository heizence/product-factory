import { Stack } from 'expo-router';
import { installGlobalErrorLogging } from '@/lib/logger';

installGlobalErrorLogging();

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
