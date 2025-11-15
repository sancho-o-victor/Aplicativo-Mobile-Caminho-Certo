import React, { useCallback, useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView, Animated, Easing } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { DrawerNavigationProp } from '@react-navigation/drawer'; 

// Importa a tipagem do RightDrawerParamList para pegar os parâmetros
// e a DrawerParamList, que é o objeto pai
import { RightDrawerParamList, DrawerParamList } from '../navigation/navigation';

// Tipagem da Rota
type ScheduledArrivalsRouteProp = RouteProp<RightDrawerParamList, 'ScheduledArrivals'>;

// Tipagem para o objeto de navegação, usando o DrawerParamList (o nível que tem o closeDrawer)
type DrawerNavProp = DrawerNavigationProp<DrawerParamList>;


const { width } = Dimensions.get('window');

// --- TIPAGEM E FUNÇÕES DE AJUDA ---

interface ArrivalInfo {
    lineCode: string;
    lineName: string;
    arrivalTime: string;
}

// Função para agrupar as chegadas em pares
const groupArrivals = (arrivals: ArrivalInfo[]): ArrivalInfo[][] => {
    const grouped: ArrivalInfo[][] = [];
    for (let i = 0; i < arrivals.length; i += 2) {
        grouped.push(arrivals.slice(i, i + 2));
    }
    return grouped;
};


// --- Componentes Mockados de Exemplo ---

// Componente para criar o efeito Marquee (rolagem lateral de texto)
const MarqueeText: React.FC<{ text: string }> = ({ text }) => {
    const scrollX = useRef(new Animated.Value(0)).current;
    const [textWidth, setTextWidth] = useState(0);
    // Ajusta o containerWidth para garantir espaço para o botão e paddings
    const containerWidth = width * 0.85 - 100; 

    useEffect(() => {
        if (textWidth > containerWidth) {
            // Fator reduzido de 25 para 15 para acelerar a rolagem e aumentar a suavidade
            const duration = textWidth * 15; // Velocidade baseada no tamanho do texto
            
            // Loop de animação
            const animate = () => {
                scrollX.setValue(0);
                Animated.timing(scrollX, {
                    toValue: -textWidth + containerWidth,
                    duration: duration,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }).start(() => {
                    // Pequena pausa antes de começar novamente
                    setTimeout(animate, 2000); 
                });
            };
            
            animate();
        } else {
            // Garante que a animação pare se o texto for curto
            scrollX.setValue(0);
        }
    }, [textWidth, containerWidth, scrollX]);

    return (
        // Oculta o conteúdo que excede a largura do container
        <View style={{ overflow: 'hidden', width: '100%' }}> 
            <Animated.Text
                style={[styles.stopNameText, {
                    transform: [{ translateX: scrollX }]
                }]}
                onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
                numberOfLines={1}
            >
                {text}
            </Animated.Text>
        </View>
    );
};


// Componente para uma única linha de chegada dentro do cartão agrupado
const ArrivalLine: React.FC<ArrivalInfo & { isLast: boolean }> = ({ lineCode, lineName, arrivalTime, isLast }) => {
    return (
        <View>
            <View style={styles.cardItem}>
                <View style={styles.cardLeft}>
                    {/* Código da Linha em destaque */}
                    <View style={styles.lineCodeContainer}>
                        <Text style={styles.lineCodeText}>{lineCode}</Text>
                    </View>
                    {/* Nome da Linha */}
                    <View style={styles.lineNameContainer}>
                        <Text style={styles.lineNameMainText} numberOfLines={2}>{lineName}</Text>
                    </View>
                </View>
                {/* Horário de Chegada */}
                <Text style={styles.arrivalTimeText}>{arrivalTime}</Text>
            </View>
            {/* Divisor (apenas se não for o último item do grupo) */}
            {!isLast && <View style={styles.divider} />}
        </View>
    );
};


// Componente para o cartão agrupado de chegadas (a nova estrutura)
const GroupedArrivalCard: React.FC<{ arrivals: ArrivalInfo[] }> = ({ arrivals }) => {
    return (
        <View style={styles.groupedCard}>
            {arrivals.map((item, index) => (
                <ArrivalLine 
                    key={index}
                    {...item}
                    // isLast é true se este for o último item no array de chegadas
                    isLast={index === arrivals.length - 1} 
                />
            ))}
        </View>
    );
};


// --- Dados Mockados de Chegadas ---
const MOCK_ARRIVALS: ArrivalInfo[] = [
    { lineCode: '510', lineName: 'PARQUE JUREMA via SÃO CRISTÓVÃO', arrivalTime: '12:44' },
    { lineCode: '509', lineName: 'PARQUE JUREMA via SHOPPING / SÃO JOÃO', arrivalTime: '13:59' },
    { lineCode: '603', lineName: 'PARQUE JUREMA via MIGUEL ROSA / RODOVIÁRIA', arrivalTime: '14:15' },
    { lineCode: '703', lineName: 'PARQUE JUREMA via BARÃO / RODOVIÁRIA', arrivalTime: '14:30' },
    { lineCode: '801', lineName: 'DIRCEU via CENTRO', arrivalTime: '14:45' },
    { lineCode: '802', lineName: 'REDENÇÃO via NOVO HORIZONTE', arrivalTime: '15:01' },
];


// --- Tela Principal ---

export default function ScheduledArrivalsScreen() {
    const route = useRoute<ScheduledArrivalsRouteProp>();
    
    // Força a tipagem para o DrawerNavigator para ter acesso aos métodos de navegação
    const navigation = useNavigation<DrawerNavProp>();
    
    // Pega os parâmetros passados pelo MapScreen
    const { stopId, stopName } = route.params;

    // Função para retornar à tela anterior (MapScreen), que também fecha o Drawer.
    const handleGoBack = useCallback(() => {
        // Usa goBack() que é a função padrão para retornar à tela anterior, 
        // fechando o Drawer ou retornando na stack, dependendo do contexto.
        navigation.goBack(); 
    }, [navigation]);

    // Divide as chegadas em duas listas (Programadas e Próximas)
    // Usando uma divisão simples aqui para simular a lógica de categorização
    const scheduledArrivals = MOCK_ARRIVALS.slice(0, 3); // Ex: 3 programadas
    const nearbyArrivals = MOCK_ARRIVALS.slice(3, 6);   // Ex: 3 próximas

    // Agrupa as chegadas em pares para o novo layout
    const groupedScheduled = groupArrivals(scheduledArrivals);
    const groupedNearby = groupArrivals(nearbyArrivals);

    return (
        <View style={styles.container}>
            {/* 1. HEADER LARANJA */}
            <View style={styles.header}>
                {/* Container para o botão e o conteúdo principal do header */}
                <View style={styles.headerRow}>
                    
                    {/* Botão de Voltar - Agora funcional com navigation.goBack() */}
                    <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
                        {/* A cor do ícone foi alterada de "#000" para o laranja "#FF8C00" */}
                        <Ionicons name="chevron-back" size={28} color="#FF8C00" />
                    </TouchableOpacity>

                    {/* Conteúdo do Header - Alinhado ao lado e com flex: 1 para ocupar espaço restante */}
                    <View style={styles.headerContent}>
                        {/* Nome da Parada com Efeito Marquee */}
                        <MarqueeText text={stopName || 'Parada Desconhecida'} />

                        {/* Informações de distância (Mockadas) */}
                        <Text style={styles.distanceText}>26 metros - <MaterialCommunityIcons name="walk" size={16} color="#FFF" /> 1 min</Text>
                    </View>
                </View>
            </View>

            {/* 2. CONTEÚDO PRINCIPAL (SCROLL VIEW) */}
            <ScrollView style={styles.scrollView}>
                
                {/* Seção Chegadas Programadas */}
                <Text style={styles.sectionTitle}>Chegadas programadas</Text>
                <View style={styles.cardList}>
                    {groupedScheduled.map((group, index) => (
                        <GroupedArrivalCard key={index} arrivals={group} />
                    ))}
                    {/* Se houver um número ímpar, o último item será em um grupo de 1. */}
                </View>

                {/* Seção Também por aqui */}
                <Text style={styles.sectionTitle}>Também por aqui</Text>
                <View style={[styles.cardList, styles.lastCardList]}>
                    {groupedNearby.map((group, index) => (
                        <GroupedArrivalCard key={index} arrivals={group} />
                    ))}
                </View>
                
                <View style={{ height: 50 }} /> {/* Espaçamento final */}
            </ScrollView>
        </View>
    );
}

// --- Estilos ---
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF', 
    },
    header: {
        backgroundColor: '#FF8C00', // Laranja vibrante
        paddingTop: 50, // Espaço para barra de status
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    // NOVO ESTILO: Garante que o botão e o conteúdo principal fiquem na mesma linha
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5, // Pequeno ajuste de margem
    },
    headerContent: {
        // Agora ocupa o espaço restante após o botão
        flex: 1, 
        height: 80, // Mantém altura fixa
        justifyContent: 'center', // Centraliza verticalmente o texto
        paddingLeft: 10, // Espaçamento entre o botão e o nome da parada
    },
    // Botão de Voltar - Removendo posicionamento absoluto
    backButton: {
        backgroundColor: '#ffffffff', // Branco
        borderRadius: 50,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
        zIndex: 10,
        // Define um tamanho fixo para o botão não se deformar
        width: 44, 
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stopNameText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 5,
    },
    distanceText: {
        fontSize: 16,
        color: '#FFF',
        opacity: 0.8,
        marginTop: 5,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 15,
        paddingTop: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 20,
        marginBottom: 10,
    },
    cardList: {
        // Estilos para a lista de cartões (agora contendo GroupedArrivalCard)
    },
    lastCardList: {
        marginBottom: 30,
    },
    
    // --- ESTILOS ATUALIZADOS PARA O CARTÃO AGRUPADO (Sombra Forçada) ---
    groupedCard: {
        backgroundColor: '#FFF', // BRANCO
        borderRadius: 12,
        marginBottom: 5, 
        // Forçando a visibilidade da sombra ao máximo
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 }, // Maior deslocamento para ser visível
        shadowOpacity: 0.2, // Opacidade mais alta (mais escura)
        shadowRadius: 5, // Raio de desfoque muito alto
        elevation: 12, // Elevação Android máxima
        zIndex: 1, // Garante que o card fique sobre outros elementos se houver sobreposição
    },
    // Estilo para um item individual dentro do cartão agrupado
    cardItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20, // Aumentado para esticar o card
        paddingHorizontal: 15, 
    },
    // Linha divisória fina
    divider: {
        height: 1,
        backgroundColor: '#E0E0E0', // Cor cinza clara
        marginHorizontal: 0, // Linhas encostam nas bordas
    },
    
    cardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    lineCodeContainer: {
        backgroundColor: '#000',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginRight: 15, // Aumentado para melhor espaçamento
        minWidth: 50, 
        alignItems: 'center',
    },
    lineCodeText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    lineNameContainer: {
        flex: 1,
    },
    lineNameMainText: {
        fontSize: 15, // Levemente maior
        color: '#333',
        fontWeight: '600',
    },
    arrivalTimeText: {
        fontSize: 18, // Maior e mais visível
        fontWeight: 'bold',
        color: '#000000ff', // Mantém o horário em laranja para destaque
        marginLeft: 10, 
    }
});
