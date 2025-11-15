import React, { useRef, useCallback, useState, useEffect } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    Dimensions, 
    Animated, 
    PanResponder, 
    TouchableOpacity,
    Alert,
    ScrollView, 
    TextInput, 
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Feather, Ionicons } from '@expo/vector-icons'; // Adicionei Ionicons para o ícone de caminhada
import * as Location from 'expo-location'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { useNavigation } from '@react-navigation/native';

// ⭐ IMPORTAÇÕES NECESSÁRIAS PARA O DRAWER
import { DrawerNavigationProp } from '@react-navigation/drawer';
// Importa as tipagens corrigidas do seu arquivo de navegação
import { DrawerParamList, RightDrawerParamList } from '../navigation/navigation'; 
import { NavigatorScreenParams } from '@react-navigation/native'; // Necessário para a tipagem abaixo

// Importa o componente do ícone customizado
import StopMarkerIcon from '../components/StopMarkerIcon';

// ⭐ IMPORTANTE: Assegure que o caminho e o nome do arquivo estão corretos.
const CaminhoCertoIcon = require('../../assets/Icone-Caminho-Certo.png');


const { width, height } = Dimensions.get('window');

// CONSTANTES REVISADAS
const VISIBLE_HEADER_HEIGHT = 100; 
const BOTTOM_SHEET_MAX_OFFSET = 50; 
const PULL_HANDLE_EXTRA_MARGIN = 90; 

// --- FUNÇÃO AUXILIAR: FÓRMULA DE HAVERSINE ---
// Calcula a distância entre dois pontos (em quilômetros)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Raio da Terra em km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distância em km
};

// --- DADOS E TIPOS DAS PARADAS NO MAPA ---

// INTERFACE para paradas reais no mapa
interface BusStop {
    id: string;
    name: string;
    lines: string; // Ex: '509, 510'
    latitude: number;
    longitude: number;
}

// DADOS ESTÁTICOS DAS PARADAS (Baseado na sua tabela PNG)
const MAP_BUS_STOPS: BusStop[] = [
    { id: 'P1', name: 'AV. JOAQUIM NELSON', lines: '509, 510', latitude: -5.11266, longitude: -42.75242 },
    { id: 'P2', name: 'RUA RONDÔNIA, 3675', lines: '509, 510', latitude: -5.11274, longitude: -42.75245 },
    { id: 'P3', name: 'RUA ARLINDO NOGUEIRA', lines: '509, 510', latitude: -5.08807, longitude: -42.81014 },
    { id: 'P4', name: 'PRAÇA DO FRIPISA', lines: '509, 510', latitude: -5.08744, longitude: -42.81046 },
    // Adicionando uma parada que só tem o 509 para variar os dados do card
    { id: 'P5', name: 'RUA CORONEL LUCAS', lines: '509', latitude: -5.10000, longitude: -42.78000 },
];


// TIPO DA PARADA PRÓXIMA (Agora com dados calculados)
interface NearestStop extends BusStop {
    distanceKm: number; // Distância em KM
    distanceText: string; // Ex: '237 metros'
    timeText: string; // Ex: '3 min' (estimativa de caminhada)
    // Para simplificar o card, pegamos o primeiro ônibus da lista (509 ou 510)
    primaryLine: string;
    primaryLineDescription: string;
}

// TIPO DE NAVEGAÇÃO CORRIGIDO
type MapScreenNavigationProp = DrawerNavigationProp<DrawerParamList, 'MapDrawer'>;

export default function MapScreen() {
    const navigation = useNavigation<MapScreenNavigationProp>(); 
    const insets = useSafeAreaInsets(); 
    const mapRef = useRef<MapView>(null); 

    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
    // ⭐ NOVO ESTADO: Armazena as paradas mais próximas (ordenadas)
    const [nearestStops, setNearestStops] = useState<NearestStop[]>([]); 


    // --- FUNÇÃO: CALCULA E ORDENA AS PARADAS PRÓXIMAS ---
    const calculateNearestStops = useCallback((location: Location.LocationObject) => {
        if (!location) return;

        const { latitude, longitude } = location.coords;

        const calculatedStops: NearestStop[] = MAP_BUS_STOPS.map(stop => {
            const distanceKm = calculateDistance(latitude, longitude, stop.latitude, stop.longitude);
            const distanceMeters = distanceKm * 1000;
            
            // Texto de Distância: formatar para metros ou km
            const distanceText = distanceMeters < 1000 
                ? `${Math.round(distanceMeters)} metros`
                : `${(distanceKm).toFixed(1)} km`;
            
            // Estimativa de tempo de caminhada (Ex: 5 km/h)
            // Tempo em horas = Distância em km / Velocidade (5 km/h)
            const timeHours = distanceKm / 5; 
            // Tempo em minutos
            const timeMinutes = Math.max(1, Math.round(timeHours * 60)); // Mínimo de 1 min
            const timeText = `${timeMinutes} min`;

            // Dados da Linha para o Card (Mockado Simplificado, baseado no 'lines')
            const linesArray = stop.lines.split(',').map(l => l.trim());
            const primaryLine = linesArray[0] || 'N/A';
            const primaryLineDescription = primaryLine === '509' 
                ? 'PARQUE JUREMA via SHOPPING'
                : primaryLine === '510' 
                ? 'SÃO CRISTÓVÃO via TERMINAL'
                : 'Linha Indisponível';

            return {
                ...stop,
                distanceKm,
                distanceText,
                timeText,
                primaryLine,
                primaryLineDescription,
            };
        });

        // Ordena pela menor distância
        calculatedStops.sort((a, b) => a.distanceKm - b.distanceKm);
        
        // Mantém apenas as 4 mais próximas para o Bottom Sheet
        setNearestStops(calculatedStops.slice(0, 4));

    }, []);

    // --- Lógica de Geolocalização ---
    const getLocationPermission = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permissão Negada', 'Não foi possível obter permissão para acessar a localização.');
            return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setUserLocation(location);
        
        // 1. Recentraliza o mapa para a localização do usuário
        recenterMap(location.coords.latitude, location.coords.longitude, 0.015); 
        
        // 2. Calcula e atualiza as paradas próximas
        calculateNearestStops(location);
    };

    useEffect(() => {
        getLocationPermission();
        
        // Configura um listener para monitorar a localização em tempo real
        // O listener atualiza a localização a cada 10 segundos
        const locationSubscription = Location.watchPositionAsync(
            {
                accuracy: Location.LocationAccuracy.High,
                timeInterval: 10000, // 10 segundos
                distanceInterval: 10, // 10 metros
            },
            (newLocation) => {
                setUserLocation(newLocation);
                calculateNearestStops(newLocation);
            }
        );

        // Limpa a inscrição quando o componente é desmontado
        return () => {
            if (locationSubscription) {
                // @ts-ignore
                locationSubscription.then(sub => sub.remove());
            }
        };

    }, [calculateNearestStops]); // Adiciona calculateNearestStops como dependência

    const recenterMap = (latitude: number, longitude: number, delta = 0.01) => {
        if (mapRef.current) {
            mapRef.current.animateToRegion(
                {
                    latitude,
                    longitude,
                    latitudeDelta: delta,
                    longitudeDelta: delta,
                },
                500 
            );
        }
    };
    
    const handleRecenter = () => {
        if (userLocation) {
            recenterMap(userLocation.coords.latitude, userLocation.coords.longitude);
        } else {
            getLocationPermission();
        }
    };

    // Lógica para abrir o Drawer de Chegadas Programadas
    const handleStopPress = (stop: BusStop) => {
        try {
            navigation.navigate('RightDrawer', { 
                screen: 'ScheduledArrivals', 
                params: { 
                    stopId: stop.id, 
                    stopName: stop.name 
                } 
            });
        } catch (error) {
            console.error("Erro de navegação. Verifique se o nome da rota e da tela interna estão corretos.", error);
            Alert.alert(
                'Erro de Navegação', 
                'Não foi possível abrir o painel de Chegadas Programadas. Verifique o console para detalhes.'
            );
        }
    };

    // Componente Card de Parada
    const StopCard: React.FC<{ stop: NearestStop }> = ({ stop }) => (
        <TouchableOpacity 
            key={stop.id} 
            style={styles.stopCard}
            onPress={() => handleStopPress(stop)} // Ao clicar no card, abre o Drawer de detalhes
        >
            <View style={styles.stopCardHeader}>
                <Feather name="map-pin" size={20} color="#007BFF" /> 
                <Text style={styles.stopName}>{stop.name}</Text>
            </View>
            <View style={styles.stopDetails}>
                <Ionicons name="walk" size={16} color="#777" />
                <Text style={styles.stopInfo}>{stop.distanceText}</Text>
                <Text style={styles.stopInfo}>•</Text>
                <Text style={styles.stopInfo}>{stop.timeText}</Text>
            </View>
            
            <Text style={styles.arrivalsTitle}>Próxima Linha</Text>
            
            <View style={styles.lineTag}>
                <Text style={styles.lineTagText}>{stop.primaryLine}</Text>
            </View>
            
            <Text style={styles.lineDescription}>{stop.primaryLineDescription}</Text>
        </TouchableOpacity>
    );

    // --- Lógica da Bottom Sheet (Mantida) ---

    const snapPoints = {
        closed: height - VISIBLE_HEADER_HEIGHT - insets.bottom - PULL_HANDLE_EXTRA_MARGIN, 
        medium: height * 0.45, 
        full: BOTTOM_SHEET_MAX_OFFSET + insets.top, 
    };

    const pan = useRef(new Animated.Value(snapPoints.closed)).current; 
    
    useEffect(() => {
        pan.setOffset(snapPoints.closed);
    }, [pan, snapPoints.closed]); 


    const snapTo = useCallback((toValue: number) => {
        Animated.timing(pan, {
            toValue,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            pan.setOffset(toValue);
            pan.setValue(0);
        });
    }, [pan]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                return Math.abs(gestureState.dy) > 5;
            },
            onPanResponderMove: Animated.event(
                [null, { dy: pan }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (e, gestureState) => {
                const { vy, dy } = gestureState;
                const currentPosition = (pan as any)._offset + dy; 

                let nextSnapPoint = snapPoints.closed;

                // Lógica de snap baseada na posição
                if (currentPosition > (snapPoints.medium + snapPoints.closed) / 2) {
                    nextSnapPoint = snapPoints.closed;
                } else if (currentPosition > (snapPoints.full + snapPoints.medium) / 2) {
                    nextSnapPoint = snapPoints.medium;
                } else {
                    nextSnapPoint = snapPoints.full;
                }

                // Ajuste fino com base na velocidade
                if (vy < -0.5) { // Arrasto rápido para cima
                    nextSnapPoint = currentPosition > snapPoints.medium ? snapPoints.medium : snapPoints.full;
                } else if (vy > 0.5) { // Arrasto rápido para baixo
                    nextSnapPoint = currentPosition < snapPoints.medium ? snapPoints.medium : snapPoints.closed;
                }
                
                // Garante que o snap não vá além dos limites
                if (nextSnapPoint < snapPoints.full) nextSnapPoint = snapPoints.full;
                if (nextSnapPoint > snapPoints.closed) nextSnapPoint = snapPoints.closed;

                snapTo(nextSnapPoint);
            },
        })
    ).current;

    const translateY = pan.interpolate({
        inputRange: [snapPoints.full, snapPoints.closed],
        outputRange: [snapPoints.full, snapPoints.closed],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.container}>
            {/* MAPA */}
            <MapView
                ref={mapRef} 
                style={styles.map}
                // Região inicial centralizada em Teresina
                initialRegion={{
                    latitude: -5.093159, 
                    longitude: -42.803716,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                }}
            >
                {/* --- RENDERIZAÇÃO DE TODAS AS PARADAS COM ÍCONE CUSTOMIZADO --- */}
                {MAP_BUS_STOPS.map(stop => (
                    <Marker
                        key={stop.id}
                        coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
                        title={stop.name}
                        description={`Linhas: ${stop.lines}`}
                        onPress={() => handleStopPress(stop)} // Chama a navegação corrigida
                    >
                        {/* Componente personalizado para o ícone */}
                        <StopMarkerIcon iconSource={CaminhoCertoIcon} />
                    </Marker>
                ))}

                {/* Localização do Usuário */}
                {userLocation && (
                    <Marker
                        coordinate={{ 
                            latitude: userLocation.coords.latitude, 
                            longitude: userLocation.coords.longitude 
                        }}
                        title="Sua Posição"
                        pinColor="blue"
                    />
                )}
            </MapView>
            
            {/* BOTÕES DE AÇÃO FLUTUANTES (Mantidos) */}
            <View style={[styles.buttonsContainer, { top: insets.top + 10 }]}>
                
                <TouchableOpacity 
                    style={styles.button} 
                    onPress={() => {
                        // Abre o Drawer lateral da esquerda
                        navigation.openDrawer(); 
                    }}
                >
                    <Feather name="menu" size={24} color="#333" />
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleRecenter} 
                >
                    <Feather name="crosshair" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* BOTTOM SHEET (Conteúdo alterado para usar nearestStops) */}
            <Animated.View
                style={[
                    styles.bottomSheet,
                    { height: height - snapPoints.full }, 
                    { transform: [{ translateY }] },
                    { paddingBottom: insets.bottom } 
                ]}
                {...panResponder.panHandlers}
            >
                {/* Indicador de arrasto (dragIndicator) */}
                <View style={styles.dragIndicator} />

                {/* Barra de Busca (searchBarContainer) */}
                <View style={styles.searchBarContainer}>
                    <Feather name="search" size={20} color="#777" style={styles.searchIcon} />
                    <TextInput 
                        placeholder="Linhas e destinos" 
                        style={styles.searchInput}
                        onFocus={() => snapTo(snapPoints.full)} 
                    />
                </View>

                {/* Título "Paradas próximas" (sectionHeader) */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Paradas próximas ({nearestStops.length} encontradas)</Text>
                </View>

                {/* ScrollView Horizontal para os Cards - AGORA USA nearestStops */}
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.stopsScrollContainer}
                >
                    {/* Renderiza as paradas mais próximas e calculadas */}
                    {nearestStops.length > 0 ? (
                        nearestStops.map(stop => (
                            <StopCard key={stop.id} stop={stop} />
                        ))
                    ) : (
                         <Text style={styles.noStopsText}>
                             {userLocation ? 'Calculando paradas próximas...' : 'Aguardando localização...'}
                         </Text>
                    )}
                </ScrollView>

                {/* Conteúdo principal (abaixo dos cards) - adicione se necessário */}
                <ScrollView contentContainerStyle={styles.mainContent}>
                    <Text style={{color: '#999', marginTop: 20}}>Arraste para cima para ver mais opções de linhas e filtros.</Text>
                </ScrollView>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create<any>({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    map: {
        width: width,
        height: '100%',
    },
    // --- Estilos dos Botões Flutuantes ---
    buttonsContainer: {
        position: 'absolute',
        width: width - 40,
        marginHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 10, 
    },
    button: {
        backgroundColor: '#fff',
        borderRadius: 50, 
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 5,
    },
    // --- Estilos da BOTTOM SHEET ---
    bottomSheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        width: width,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
    },
    dragIndicator: {
        width: 40,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: '#ccc',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 10,
    },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5', 
        borderRadius: 30, 
        marginHorizontal: 20,
        marginBottom: 15,
        paddingHorizontal: 15,
        height: 50,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        height: '100%', 
    },
    sectionHeader: {
        marginHorizontal: 20,
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    stopsScrollContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20, 
    },
    noStopsText: {
        paddingLeft: 10,
        color: '#999',
    },
    // ⭐ AJUSTES NO CARD
    stopCard: {
        backgroundColor: '#fff',
        borderRadius: 12, 
        padding: 18, 
        marginRight: 15, 
        width: width * 0.75, 
        height: 190, 
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 }, 
        shadowOpacity: 0.1, 
        shadowRadius: 8, 
        elevation: 5,
        borderWidth: 0, 
    },
    stopCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    stopName: {
        fontSize: 18, 
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#333',
        flexShrink: 1, // Garante que o texto se ajusta
    },
    stopDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        marginTop: 5,
    },
    stopInfo: {
        fontSize: 14,
        color: '#777',
        marginRight: 8, // Aumentei o espaçamento
        marginLeft: 4,
    },
    arrivalsTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#555',
    },
    lineTag: {
        backgroundColor: '#333',
        borderRadius: 5,
        paddingHorizontal: 8,
        paddingVertical: 3,
        alignSelf: 'flex-start',
        marginBottom: 5,
    },
    lineTagText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    lineDescription: {
        fontSize: 14, 
        color: '#555',
    },
    mainContent: {
        paddingHorizontal: 20,
        paddingBottom: 100, 
    }
});
