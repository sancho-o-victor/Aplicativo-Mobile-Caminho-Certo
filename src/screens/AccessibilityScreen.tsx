// src/screens/AccessibilityScreen.tsx
import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TouchableOpacity, 
    ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentComponentProps } from '@react-navigation/drawer';

// --- Componente Customizado do Toggle Switch ---

interface ToggleSwitchProps {
    value: boolean;
    onToggle: () => void;
}

/**
 * Renderiza o botão de alternância ON/OFF, alternando entre Laranja e Cinza.
 */
const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ value, onToggle }) => {
    // Cores e posições dinâmicas baseadas no estado 'value'
    const backgroundColor = value ? '#FF6200' : '#E0E0E0'; // Laranja ou Cinza Claro
    const translateX = value ? 22 : 2; // Posição (Direita ou Esquerda)

    return (
        <TouchableOpacity 
            style={[styles.toggleContainer, { backgroundColor }]} 
            onPress={onToggle}
            activeOpacity={0.8}
        >
            {/* O círculo branco que se move */}
            <View style={[styles.toggleCircle, { transform: [{ translateX }] }]} />
        </TouchableOpacity>
    );
};

// --- Estrutura da Tela de ACESSIBILIDADE (Componente Renomeado) ---

export default function AccessibilityScreen({ navigation }: { navigation: any }) {
    // Estado único para gerenciar todas as configurações
    const [settings, setSettings] = useState({
        // Acessibilidade por voz
        leituraAutomatica: true,
        comandoVoz: true,
        avisosSonoros: false,
        guiaRotaAudio: true,
        // Sensacoes e Feedback
        vibracao: true,
        modoSilencioso: true,
        assistenteContinuo: false,
        // Visual e Interface
        textoGrande: true,
        autoContraste: true,
        botoesAmpliados: true,
        // Localizacao
        detectarPonto: true,
        avisoChegadaOnibus: false,
    });

    /**
     * Função genérica para alternar qualquer configuração.
     */
    const handleToggle = (key: keyof typeof settings) => {
        setSettings(prev => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    /**
     * Componente auxiliar para renderizar cada linha de configuração
     */
    const SettingItem = ({ label, settingKey }: { label: string, settingKey: keyof typeof settings }) => (
        <View style={styles.itemContainer}>
            <Text style={settings[settingKey] ? styles.itemLabelActive : styles.itemLabelInactive}>
                {label}
            </Text>
            <ToggleSwitch 
                value={settings[settingKey]} 
                onToggle={() => handleToggle(settingKey)}
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Cabeçalho do App (Laranja e Fixo) */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Acessibilidade</Text>
                <View style={{ width: 24 }} /> {/* Espaçador para centralizar o título */}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* 1. ACESSIBILIDADE POR VOZ */}
                <Text style={styles.sectionTitle}>Acessibilidade por voz</Text>
                <SettingItem label="Leitura por voz automática" settingKey="leituraAutomatica" />
                <SettingItem label="Comando de voz" settingKey="comandoVoz" />
                <SettingItem label="Avisos sonoros" settingKey="avisosSonoros" />
                <SettingItem label="Guia de rota por áudio" settingKey="guiaRotaAudio" />

                {/* 2. SENSAÇÕES E FEEDBACK */}
                <Text style={styles.sectionTitle}>Sensações e Feedback</Text>
                <SettingItem label="Vibração" settingKey="vibracao" />
                <SettingItem label="Modo silencioso" settingKey="modoSilencioso" />
                <SettingItem label="Assistente contínuo" settingKey="assistenteContinuo" />

                {/* 3. VISUAL E INTERFACE */}
                <Text style={styles.sectionTitle}>Visual e Interface</Text>
                <SettingItem label="Texto grande" settingKey="textoGrande" />
                <SettingItem label="Auto contraste" settingKey="autoContraste" />
                <SettingItem label="Botões ampliados" settingKey="botoesAmpliados" />

                {/* 4. LOCALIZAÇÃO */}
                <Text style={styles.sectionTitle}>Localização</Text>
                <SettingItem label="Detectar ponto automaticamente" settingKey="detectarPonto" />
                <SettingItem label="Aviso de chegada de ônibus" settingKey="avisoChegadaOnibus" />

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 60,
        backgroundColor: '#FFAE00', // Laranja do Caminho Certo
        paddingHorizontal: 15,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    backButton: {
        padding: 5,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 25,
        marginBottom: 10,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    itemLabelActive: {
        fontSize: 16,
        color: '#FFAE00', // Texto laranja quando ativo
    },
    itemLabelInactive: {
        fontSize: 16,
        color: '#555', // Texto cinza escuro quando inativo
    },
    // Estilos do Toggle Switch
    toggleContainer: {
        width: 48,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        paddingHorizontal: 2,
        // A cor de fundo é definida dinamicamente
    },
    toggleCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.5,
        elevation: 3,
        // A transformação de posição é definida dinamicamente
    },
});
