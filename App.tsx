import 'react-native-gesture-handler'; // Deve estar no topo!

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Dimensions } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import SplashScreen from './src/screens/SplashScreen'; 
import MapScreen from './src/screens/MapScreen'; 
import DrawerContent from './src/screens/DrawerContent';
import AccessibilityScreen from './src/screens/AccessibilityScreen'; 
import SearchScreen from './src/screens/SearchScreen'; 
import ConfigurationsScreen from './src/screens/ConfigurationsScreen'; 
import MessagesScreen from './src/screens/MessagesScreen'; 
// 💡 NOVO: Importa a tela que será exibida no Drawer Direita
import ScheduledArrivalsScreen from './src/screens/ScheduledArrivalsScreen'; 

import { RootStackParamList, DrawerParamList, RightDrawerParamList } from './src/navigation/navigation'; 
import { LoginProvider } from './src/context/LoginContext'; 

const Stack = createNativeStackNavigator<RootStackParamList>();
// Este é o Drawer Principal (Gaveta da Esquerda)
const MainDrawer = createDrawerNavigator<DrawerParamList>(); 
const { width } = Dimensions.get('window');

// --- 1. CONFIGURAÇÃO DO DRAWER DA DIREITA (ANINHADO) ---
// Define o Navigator que irá hospedar a tela de Chegadas Programadas.
// Ele usa a tipagem RightDrawerParamList que definimos.
const RightDrawerInternal = createDrawerNavigator<RightDrawerParamList>();

function RightDrawerNavigator() {
    return (
        <RightDrawerInternal.Navigator
            // O RightDrawer deve sempre vir da direita para a esquerda
            screenOptions={{
                drawerPosition: 'right',
                drawerType: 'slide', 
                headerShown: false,
                // Faz com que o mapa no fundo fique visível
                overlayColor: 'transparent', 
            }}
        >
            {/* O nome "ScheduledArrivals" DEVE ser o mesmo usado na navegação do MapScreen.tsx */}
            <RightDrawerInternal.Screen 
                name="ScheduledArrivals" 
                component={ScheduledArrivalsScreen} 
            />
        </RightDrawerInternal.Navigator>
    );
}

// --- 2. CONFIGURAÇÃO DO DRAWER PRINCIPAL (GAVETA DA ESQUERDA) ---
// Esta função agora usa o MainDrawer (renomeado para evitar conflito)
function DrawerNavigator() {
    return (
        <MainDrawer.Navigator
            initialRouteName="MapDrawer"
            drawerContent={(props) => <DrawerContent {...props} />}
            screenOptions={{
                headerShown: false, 
                drawerType: 'front', 
                drawerStyle: {
                    width: width, 
                },
            }}
        >
            <MainDrawer.Screen 
                name="MapDrawer" 
                component={MapScreen} 
                options={{ 
                    title: 'Mapa Principal',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="map-outline" size={size} color={color} />
                    ),
                }}
            />
            
            {/* 🔑 SOLUÇÃO DO ERRO: ADICIONA A ROTA RightDrawer AQUI */}
            {/* O nome "RightDrawer" DEVE ser o mesmo usado na tipagem e no MapScreen.tsx */}
            <MainDrawer.Screen 
                name="RightDrawer" 
                component={RightDrawerNavigator} // Usa o Navigator aninhado que criamos acima
                options={{
                    // Esta tela não deve aparecer no menu da gaveta esquerda
                    drawerItemStyle: { display: 'none' }, 
                }}
            />
            
            <MainDrawer.Screen 
                name="Accessibility" 
                component={AccessibilityScreen} 
                options={{ headerShown: false }} 
            />

            <MainDrawer.Screen 
                name="Configurations" 
                component={ConfigurationsScreen} 
                options={{ headerShown: false }} 
            />
            
            <MainDrawer.Screen 
                name="Messages" 
                component={MessagesScreen} 
                options={{ headerShown: false }} 
            />
        </MainDrawer.Navigator>
    );
}

// Navegação principal: Splash -> Drawer (que contém o MapScreen) -> SearchScreen
export default function App() {
    return (
        <LoginProvider>
            <NavigationContainer>
                <Stack.Navigator 
                    initialRouteName="Splash" 
                    screenOptions={{ headerShown: false }}
                >
                    <Stack.Screen name="Splash" component={SplashScreen} />
                    <Stack.Screen name="Drawer" component={DrawerNavigator} />
                    
                    <Stack.Screen name="Search" component={SearchScreen} />
                    
                </Stack.Navigator>
            </NavigationContainer>
        </LoginProvider>
    );
}
