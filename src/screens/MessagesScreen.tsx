import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TouchableOpacity, 
    ScrollView,
    Platform,
    UIManager,
    LayoutAnimation
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Ativa o LayoutAnimation no Android (necessário para animações automáticas)
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- Dados Mockados (Simulando Mensagens de API) ---
interface Message {
    id: number;
    title: string;
    content: string;
    type: 'Critical' | 'Scheduled' | 'Update' | 'Info';
    isRead: boolean; // Pode ser útil futuramente
}

const mockMessages: Message[] = [
    {
        id: 1,
        title: "Atraso Crítico:",
        content: "Linha 402 - Terminal X está operando com 15 minutos de atraso devido a um acidente na via principal. Pedimos desculpas pelo inconveniente.",
        type: 'Critical',
        isRead: false,
    },
    {
        id: 2,
        title: "Desvio programado:",
        content: "A parada Central será desativada amanhã (12/03) das 8h às 17h. Use a parada alternativa: [Nome da Rua]. Por favor, planeje sua rota com antecedência.",
        type: 'Scheduled',
        isRead: true,
    },
    {
        id: 3,
        title: "Próxima Partida:",
        content: "Sua Linha Favorita (205) está a 5 minutos da sua parada salva. Saia agora! O tráfego está normal.",
        type: 'Info',
        isRead: true,
    },
    {
        id: 4,
        title: "Novas Linhas:",
        content: "Nova Linha Expressa 800 Leste-Oeste está disponível no app a partir de hoje! Informamos sobre o reajuste tarifário, válido a partir do dia 01/05. Acesse o site para mais detalhes.",
        type: 'Update',
        isRead: false,
    },
];

// --- Componente de Card Individual ---

interface MessageCardProps {
    message: Message;
    isExpanded: boolean;
    onPress: () => void;
}

const MessageCard: React.FC<MessageCardProps> = ({ message, isExpanded, onPress }) => {
    // Determina o estilo do cabeçalho com base no estado e tipo da mensagem
    const headerStyle = {
        backgroundColor: '#FFAE00', // Laranja Padrão
    };

    return (
        <TouchableOpacity 
            style={styles.cardContainer} 
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Cabeçalho do Card (Laranja) */}
            <View style={[styles.cardHeader, headerStyle]}>
                {/* O estilo cardTitle tem cor: '#E45F00' (laranja escuro) */}
                <Text style={styles.cardTitle}>{message.title}</Text>
            </View>

            {/* Conteúdo Expansível */}
            <View style={styles.cardBody}>
                {/* O conteúdo é sempre exibido, mas com truncamento quando não expandido */}
                <Text 
                    style={styles.cardContent} 
                    numberOfLines={isExpanded ? undefined : 2} // Trunca para 2 linhas se não estiver expandido
                >
                    {message.content}
                </Text>

                {/* Seta de expansão/recolhimento no final */}
                <Ionicons 
                    name={isExpanded ? "chevron-up" : "chevron-down"} 
                    size={20} 
                    color="#FF6200" // Cor Laranja para o ícone
                    style={styles.expandIcon}
                />
            </View>
        </TouchableOpacity>
    );
};

// --- Tela Principal de Mensagens ---

export default function MessagesScreen({ navigation }: { navigation: any }) {
    // Estado para armazenar o ID da mensagem atualmente expandida
    const [expandedId, setExpandedId] = useState<number | null>(null);

    /**
     * Alterna o estado de expansão do card. 
     * Se o ID for o mesmo, recolhe. Se for diferente, expande o novo.
     */
    const handleToggleExpand = (id: number) => {
        // Inicia a animação de layout
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        
        setExpandedId(prevId => (prevId === id ? null : id));
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Cabeçalho do App (Laranja e Fixo) */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mensagens</Text>
                <View style={{ width: 24 }} /> {/* Espaçador para centralizar o título */}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {mockMessages.map(message => (
                    <MessageCard
                        key={message.id}
                        message={message}
                        isExpanded={expandedId === message.id}
                        onPress={() => handleToggleExpand(message.id)}
                    />
                ))}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f5f5f5', // Fundo levemente cinza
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
        paddingVertical: 20,
    },
    
    // --- Estilos do Card de Mensagem ---
    cardContainer: {
        backgroundColor: '#fff',
        borderRadius: 15, // Bordas bem arredondadas
        marginBottom: 20,
        shadowColor: '#000',
        // ⭐ Ajustes mais fortes para sombra projetada (iOS)
        shadowOffset: { width: 0, height: 7 }, // Mais deslocamento vertical
        shadowOpacity: 0.3, // Mais escuro
        shadowRadius: 10, // Mais desfoque
        // ⭐ Ajuste mais forte para Android
        elevation: 12, 
        overflow: 'hidden', // Importante para o visual e para manter os border radii
    },
    cardHeader: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#FFAE00', // Laranja
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#E45F00', 
        textAlign: 'center',
    },
    cardBody: {
        padding: 15,
        backgroundColor: '#fff', // Fundo branco para o corpo
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15,
    },
    cardContent: {
        fontSize: 14,
        color: '#6D4B00',
        lineHeight: 20,
        marginBottom: 10,
    },
    expandIcon: {
        alignSelf: 'flex-end',
        marginTop: 5,
    }
});
