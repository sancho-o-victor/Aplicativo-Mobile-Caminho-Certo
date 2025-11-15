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

// --- Componente Customizado do Toggle Switch (Copiado da Acessibilidade) ---

interface ToggleSwitchProps {
    value: boolean;
    onToggle: () => void;
}

/**
 * Renderiza o botão de alternância ON/OFF.
 */
const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ value, onToggle }) => {
    const backgroundColor = value ? '#FF6200' : '#E0E0E0';
    const translateX = value ? 22 : 2;

    return (
        <TouchableOpacity 
            style={[styles.toggleContainer, { backgroundColor }]} 
            onPress={onToggle}
            activeOpacity={0.8}
        >
            <View style={[styles.toggleCircle, { transform: [{ translateX }] }]} />
        </TouchableOpacity>
    );
};

// --- Estrutura da Tela de CONFIGURAÇÕES ---

/**
 * Tela de Configurações gerais do aplicativo.
 * Inclui opções como Notificações, Privacidade e Ajuda.
 */
export default function ConfigurationsScreen({ navigation }: { navigation: any }) {
    // Estado para gerenciar as configurações gerais do aplicativo
    const [configSettings, setConfigSettings] = useState({
        // Notificações
        notificacoesGerais: true,
        alertasTransito: false,
        
        // Privacidade e Segurança
        compartilharLocalizacao: false,
        anonimatoDados: true,
        
        // Atualizações e Ajuda
        atualizacaoAutomatica: true,
        modoDesenvolvedor: false,
    });

    /**
     * Função genérica para alternar qualquer configuração.
     */
    const handleToggle = (key: keyof typeof configSettings) => {
        setConfigSettings(prev => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    /**
     * Componente auxiliar para renderizar cada linha de configuração
     */
    const SettingItem = ({ label, settingKey }: { label: string, settingKey: keyof typeof configSettings }) => (
        <View style={styles.itemContainer}>
            <Text style={configSettings[settingKey] ? styles.itemLabelActive : styles.itemLabelInactive}>
                {label}
            </Text>
            <ToggleSwitch 
                value={configSettings[settingKey]} 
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
                <Text style={styles.headerTitle}>Configurações</Text>
                <View style={{ width: 24 }} /> {/* Espaçador para centralizar o título */}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* 1. NOTIFICAÇÕES */}
                <Text style={styles.sectionTitle}>Notificações</Text>
                <SettingItem label="Receber notificações gerais" settingKey="notificacoesGerais" />
                <SettingItem label="Alertas de trânsito em tempo real" settingKey="alertasTransito" />

                {/* 2. PRIVACIDADE E SEGURANÇA */}
                <Text style={styles.sectionTitle}>Privacidade e Segurança</Text>
                <SettingItem label="Compartilhar localização em tempo real" settingKey="compartilharLocalizacao" />
                <SettingItem label="Enviar dados de uso anonimamente" settingKey="anonimatoDados" />

                {/* 3. SISTEMA */}
                <Text style={styles.sectionTitle}>Sistema</Text>
                <SettingItem label="Atualização automática do app" settingKey="atualizacaoAutomatica" />
                <SettingItem label="Modo Desenvolvedor" settingKey="modoDesenvolvedor" />

                {/* Adicionar mais opções de configuração aqui, se necessário */}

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
    },
});
