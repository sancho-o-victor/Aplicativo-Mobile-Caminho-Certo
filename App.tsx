// App.tsx
import 'react-native-gesture-handler'; // Deve estar no topo!

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

import { Ionicons } from '@expo/vector-icons';

import SplashScreen from './src/screens/SplashScreen'; 
import MapScreen from './src/screens/MapScreen'; 
import DrawerContent from './src/screens/DrawerContent'; // Importa o conteúdo customizado

import { RootStackParamList, DrawerParamList } from './src/navigation/navigation'; 

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

// Função para configurar as rotas do Drawer
function DrawerNavigator() {
    return (
        <Drawer.Navigator
            initialRouteName="MapDrawer"
            screenOptions={{
                headerShown: false, // Oculta o cabeçalho padrão do Drawer
                drawerType: 'front', // 'slide' ou 'front'
            }}
            // Usa o conteúdo customizado que criamos
            drawerContent={(props) => <DrawerContent {...props} />}
        >
            <Drawer.Screen 
                name="MapDrawer" 
                component={MapScreen} 
                options={{ 
                    title: 'Mapa Principal', // Nome que aparece no menu
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="map-outline" size={size} color={color} />
                    ),
                }}
            />
        </Drawer.Navigator>
    );
}

// Navegação principal: Splash -> Drawer (que contém o MapScreen)
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Splash" 
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        {/* Agora, o Drawer é a tela principal após o Splash */}
        <Stack.Screen name="Drawer" component={DrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}