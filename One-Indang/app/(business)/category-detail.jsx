import React from 'react';
import { Text } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryDetail from '../../components/CategoryDetail';
import Touchable from '../../components/Touchable';
import { CATEGORY_CONFIGS } from '../../constants/categoryConfigs';

export default function CategoryDetailRoute() {
  const { category, id } = useLocalSearchParams();
  const router = useRouter();
  const config = CATEGORY_CONFIGS[category];
  const item = config?.data.find((d) => String(d.id) === String(id));

  if (!item) {
    return (
      <SafeAreaView style={{ flex: 1, padding: 20 }}>
        <Text>This listing could not be found.</Text>
        <Touchable accessibilityRole="button" onPress={() => router.back()}><Text>Go back</Text></Touchable>
      </SafeAreaView>
    );
  }
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CategoryDetail config={config} selectedItem={item} />
    </>
  );
}
