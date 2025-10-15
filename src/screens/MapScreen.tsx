// src/screens/MapScreen.tsx
import React, { useRef, useCallback, useState, useEffect } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    Dimensions, 
    Animated, 
    PanResponder, 
    TouchableOpacity,
    Alert 
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { Ionicons, Feather } from '@expo/vector-icons'; 
import * as Location from 'expo-location'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 

// 💥 NOVO: Importa o hook de navegação
import { useNavigation } from '@react-navigation/native';
// 💥 NOVO: Importa o tipo de navegação específico para o Drawer
import { DrawerNavigationProp } from '@react-navigation/drawer';

// Importa os tipos do seu arquivo de navegação
import { RootStackParamList, DrawerParamList } from '../navigation/navigation'; 
import { NativeStackScreenProps } from '@react-navigation/native-stack';

const { width, height } = Dimensions.get('window');
const SHEET_HEIGHT = height * 0.5;
const HEADER_HEIGHT = 80;
const FULL_OPEN_POSITION = height - SHEET_HEIGHT;
const CLOSED_POSITION = height - HEADER_HEIGHT;

// Define o tipo de navegação de MapScreen como a navegação do Drawer
type MapScreenNavigationProp = DrawerNavigationProp<DrawerParamList, 'MapDrawer'>;
// O tipo de prop da tela precisa ser alterado para refletir o Drawer,
// mas vamos usar o hook useNavigation para ser mais simples e limpo.

export default function MapScreen(/* Removendo { navigation }: MapScreenProps para usar o hook */) {
    // 💥 NOVO: Hook para acessar a navegação, que agora pode abrir o Drawer
    const navigation = useNavigation<MapScreenNavigationProp>();
    
    const insets = useSafeAreaInsets(); 
    const mapRef = useRef<MapView>(null); 

    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);

    // --- Lógica de Geolocalização e Centralização do Mapa ---
    const getLocationPermission = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permissão Negada', 'Não foi possível obter permissão para acessar a localização.');
            return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setUserLocation(location);
        recenterMap(location.coords.latitude, location.coords.longitude);
    };

    useEffect(() => {
        getLocationPermission();
    }, []);

    const recenterMap = (latitude: number, longitude: number) => {
        if (mapRef.current) {
            mapRef.current.animateToRegion(
                {
                    latitude,
                    longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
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


    // --- Lógica da Bottom Sheet em JS Puro (Mantida) ---
    const pan = useRef(new Animated.Value(CLOSED_POSITION)).current; 

    const snapTo = useCallback((toValue: number) => {
        Animated.timing(pan, {
            toValue,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [pan]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderMove: Animated.event(
                [null, { dy: pan }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (e, gestureState) => {
                const { vy, dy } = gestureState;
                if (vy > 0.5 || dy > 0) {
                    snapTo(CLOSED_POSITION);
                } else {
                    snapTo(FULL_OPEN_POSITION);
                }
                pan.extractOffset();
                pan.setValue(0);
            },
        })
    ).current;

    const translateY = pan.interpolate({
        inputRange: [FULL_OPEN_POSITION, CLOSED_POSITION],
        outputRange: [FULL_OPEN_POSITION, CLOSED_POSITION],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.container}>
            {/* MAPA */}
            <MapView
                ref={mapRef} 
                style={styles.map}
                initialRegion={{
                    latitude: -5.093159, 
                    longitude: -42.803716,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                }}
            >
                <Marker
                    coordinate={{ latitude: -5.093159, longitude: -42.803716 }}
                    title="Localização Inicial"
                />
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
            
            {/* BOTÕES DE AÇÃO FLUTUANTES */}
            <View style={[styles.buttonsContainer, { top: insets.top + 10 }]}>
                
                {/* 1. Botão Esquerdo: Abrir Drawer (Menu Hamburguer) */}
                <TouchableOpacity 
                    style={styles.button} 
                    onPress={() => {
                        // 💥 IMPLEMENTAÇÃO FINAL: Abrir o menu lateral
                        navigation.openDrawer();
                    }}
                >
                    <Feather name="menu" size={24} color="#333" />
                </TouchableOpacity>

                {/* 2. Botão Direito: Recenter (Mira) */}
                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleRecenter} 
                >
                    <Feather name="crosshair" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* BOTTOM SHEET */}
            <Animated.View
                style={[
                    styles.bottomSheet,
                    { transform: [{ translateY }] },
                ]}
                {...panResponder.panHandlers}
            >
                <View style={styles.header}>
                    <View style={styles.dragIndicator} />
                    <Text style={styles.headerText}>Opções de Rotas</Text>
                </View>
                <View style={styles.content}>
                    <Text style={styles.contentText}>Aqui irá o conteúdo da sua Bottom Sheet.</Text>
                </View>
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
    // --- Estilos dos Botões ---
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
    // --- Estilos da BOTTOM SHEET (mantidos) ---
    bottomSheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        width: width,
        height: SHEET_HEIGHT, 
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
        overflow: 'hidden',
    },
    header: {
        height: HEADER_HEIGHT,
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    dragIndicator: {
        width: 40,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: '#ccc',
        marginBottom: 10,
    },
    headerText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 20,
    },
});