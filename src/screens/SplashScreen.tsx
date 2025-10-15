// src/screens/SplashScreen.tsx
import React, { useEffect } from 'react';
import { View, Image, StyleSheet, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Importa a tipagem de rotas
import { RootStackParamList } from '../navigation/navigation'; 

// Tipagem específica para a Native Stack Navigation (que tem o método 'replace')
type AppNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

export default function SplashScreen() {
    const navigation = useNavigation<AppNavigationProp>();

    useEffect(() => {
        const timer = setTimeout(() => {
            // 💥 CORREÇÃO: Navegando para 'Drawer' (que agora é a rota principal)
            navigation.replace('Drawer'); 
        }, 2000);

        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#FFAE00" barStyle="light-content" />
            <Image
                // Caminho Relativo Corrigido: (Screen <- navigation <- src <- assets)
                source={require('../../assets/Icone-Caminho-Certo.png')}
                style={styles.logo}
                resizeMode="contain"
            />
        </View>
    );
}

// Usar StyleSheet.create<any> para evitar erros de tipagem de estilo
const styles = StyleSheet.create<any>({
    container: {
        flex: 1, 
        backgroundColor: '#FFAE00',
        justifyContent: 'center', 
        alignItems: 'center', 
    },
    logo: {
        width: 200,
        height: 200,
    },
});