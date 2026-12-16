import React from 'react';
import {NavigationContainer, DefaultTheme, DarkTheme, type Theme as NavTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {RootStackParamList} from './types';
import {BreedListScreen} from '@/screens/BreedListScreen';
import {BreedDetailScreen} from '@/screens/BreedDetailScreen';
import {useTheme} from '@/theme/ThemeProvider';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const t = useTheme();
  const navTheme: NavTheme = {
    ...(t.mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(t.mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: t.colors.bg,
      card: t.colors.surface,
      text: t.colors.text,
      border: t.colors.border,
      primary: t.colors.accent,
      notification: t.colors.accent,
    },
  };
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerLargeTitle: false,
          headerTintColor: t.colors.text,
          headerStyle: {backgroundColor: t.colors.bg},
          contentStyle: {backgroundColor: t.colors.bg},
        }}>
        <Stack.Screen
          name="BreedList"
          component={BreedListScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="BreedDetail"
          component={BreedDetailScreen}
          options={({route}) => ({title: route.params.name ?? 'Dog Breeds', headerBackTitle: ''})}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
