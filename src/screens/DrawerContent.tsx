// src/navigation/Screen/DrawerContent.tsx
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';

// Conteúdo customizado que aparecerá dentro do Drawer
export default function DrawerContent(props: any) {
    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.header}>
                <Text style={styles.title}>Caminho Certo</Text>
                <Text style={styles.subtitle}>Configurações e Opções</Text>
            </SafeAreaView>

            {/* Itens de navegação padrão */}
            <DrawerContentScrollView {...props}>
                <DrawerItemList {...props} />
                
                {/* Exemplo de item personalizado */}
                <TouchableOpacity style={styles.customItem}>
                    <Ionicons name="settings-outline" size={24} color="#333" style={{ marginRight: 10 }} />
                    <Text>Ajustes</Text>
                </TouchableOpacity>

            </DrawerContentScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        backgroundColor: '#FFAE00', // Cor do Splash
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#fff',
    },
    customItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    }
});