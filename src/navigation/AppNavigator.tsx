import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationProp, RouteProp } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import AddPlantScreen from '../screens/AddPlantScreen';
import PlantDetailScreen from '../screens/PlantDetailScreen';
import CareLogScreen from '../screens/CareLogScreen';
import { Plant } from '../types';

export type RootStackParamList = {
  Home: undefined;
  AddPlant: { plant?: Plant };
  PlantDetail: { plantId: string };
  CareLog: { plantId: string };
};

export type NavigationProps<T extends keyof RootStackParamList> = {
  navigation: NavigationProp<RootStackParamList, T>;
  route: RouteProp<RootStackParamList, T>;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FAF9F6',
        },
        headerShadowVisible: false,
        headerTintColor: '#111827',
        headerTitleStyle: {
          fontFamily: 'PlusJakartaSans_600SemiBold',
          fontSize: 18,
        },
        contentStyle: {
          backgroundColor: '#FAF9F6',
        },
      }}
    >
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AddPlant" 
        component={AddPlantScreen}
        options={{ title: 'Add Plant' }}
      />
      <Stack.Screen 
        name="PlantDetail" 
        component={PlantDetailScreen}
        options={{ title: 'Plant Details' }}
      />
      <Stack.Screen 
        name="CareLog" 
        component={CareLogScreen}
        options={{ title: 'Add Care Log' }}
      />
    </Stack.Navigator>
  );
}