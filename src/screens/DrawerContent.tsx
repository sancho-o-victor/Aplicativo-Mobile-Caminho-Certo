import React from 'react'; 
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TouchableOpacity, 
    Image, // Importado para carregar a imagem local
    Dimensions
} from 'react-native';
import { 
    DrawerContentScrollView, 
    DrawerItem, 
    DrawerContentComponentProps 
} from '@react-navigation/drawer';
import { Ionicons, Feather, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';

// 🔑 Importa o hook useLogin para acessar o Contexto
import { useLogin } from '../context/LoginContext'; 

// Definição dos tipos de aba que podem ser passados para a SearchScreen
type SearchTab = 'Linhas' | 'Rotas' | 'Favoritos';

// Componente principal do conteúdo do Drawer
export default function CustomDrawerContent(props: DrawerContentComponentProps) {
    // 🔑 Obtém a função showLoginModal do contexto
    const { showLoginModal } = useLogin();

    const handleCloseDrawer = () => {
        props.navigation.dispatch(DrawerActions.closeDrawer());
    };

    const handleLogin = () => {
        console.log('Abrindo Modal de Login via Contexto');
        
        // 1. Fecha o Drawer primeiro
        props.navigation.dispatch(DrawerActions.closeDrawer());
        
        // 2. 🔑 Chama a função do Contexto para abrir o Modal
        showLoginModal();
    };

    // ⭐ FUNÇÃO UNIFICADA: Navega para a tela de busca e seleciona a aba inicial
    // O parâmetro `initialTab` será lido pela SearchScreen para configurar o estado da tab.
    const navigateToSearchWithTab = (initialTab: SearchTab) => {
        // Navega para a tela 'Search' e passa o parâmetro `initialTab`.
        props.navigation.navigate('Search', { initialTab }); 
        // Fecha o Drawer
        props.navigation.closeDrawer(); 
    };

    return (
        <View style={styles.container}>
            {/* 1. HEADER (Laranja) */}
            <SafeAreaView style={styles.header}>
                <View style={styles.headerTitleRow}>
                    <View style={styles.logoContainer}>
                        
                        {/* 🌟 Carregando a imagem local Icone-Caminho-Certo.png */}
                        <Image
                            source={require('../../assets/Icone-Caminho-Certo.png')}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={styles.title}>CAMINHO CERTO</Text>
                    </View>
                    
                    {/* Botão X para fechar o Drawer */}
                    <TouchableOpacity onPress={handleCloseDrawer} style={styles.closeButton}>
                        <Ionicons name="close" size={30} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Área de Login */}
                <View style={styles.loginArea}>
                    <Text style={[styles.welcomeText, styles.highlightText]}>
                        Este é o Caminho Certo para você fazer seu login, clica aí!
                    </Text>
                    <Text style={styles.welcomeText}>
                        Melhore sua experiência ao se cadastrar
                    </Text>
                    {/* Chama a nova função handleLogin que usa o contexto */}
                    <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                        <Text style={styles.loginButtonText}>Login</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            {/* 2. ITENS DE NAVEGAÇÃO CUSTOMIZADOS */}
            <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollArea}>
                
                <DrawerItem
                    label="MENSAGENS"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <MaterialIcons name="inbox" size={size} color={color} />
                    )}
                    // ✅ ATUALIZADO: Navega para a tela Messages e fecha o Drawer
                    onPress={() => {
                        props.navigation.navigate('Messages');
                        props.navigation.closeDrawer();
                    }}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />
                
                <DrawerItem
                    label="CENTRAL DE AJUDA"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <Feather name="help-circle" size={size} color={color} />
                    )}
                    onPress={() => console.log('Ajuda pressionado')}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

                <DrawerItem
                    label="MAPA"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <Feather name="map" size={size} color={color} />
                    )}
                    onPress={() => props.navigation.navigate('MapDrawer')}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

                <DrawerItem
                    label="TRAÇAR ROTA"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <FontAwesome5 name="route" size={size} color={color} />
                    )}
                    // ⭐ USA FUNÇÃO UNIFICADA: Navega para Search e seleciona a aba 'Rotas'
                    onPress={() => navigateToSearchWithTab('Rotas')}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

                <DrawerItem
                    label="BUSCAR LINHAS"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <Ionicons name="search" size={size} color={color} />
                    )}
                    // ⭐ USA FUNÇÃO UNIFICADA: Navega para Search e seleciona a aba 'Linhas'
                    onPress={() => navigateToSearchWithTab('Linhas')}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

                <DrawerItem
                    label="ACESSIBILIDADE"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <FontAwesome5 name="universal-access" size={size} color={color} />
                    )}
                    onPress={() => {
                        props.navigation.navigate('Accessibility');
                        props.navigation.closeDrawer(); 
                    }}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

                {/* NOVO ITEM CONFIGURAÇÕES adicionado abaixo de ACESSIBILIDADE */}
                <DrawerItem
                    label="CONFIGURAÇÕES"
                    labelStyle={styles.itemLabel}
                    icon={({ color, size }) => (
                        <Ionicons name="settings-outline" size={size} color={color} />
                    )}
                    onPress={() => {
                        props.navigation.navigate('Configurations');
                        props.navigation.closeDrawer(); 
                    }}
                    inactiveTintColor='#fff'
                    style={styles.drawerItem}
                />

            </DrawerContentScrollView>
        </View>
    );
}

const { width } = Dimensions.get('window'); // Removido do escopo do módulo para o escopo do componente se necessário, mas está fora no original. Deixando no escopo do arquivo.
const styles = StyleSheet.create<any>({
    container: {
        flex: 1,
        backgroundColor: '#FF8C00',
    },
    header: {
        paddingTop: 10,
        paddingHorizontal: 0, 
        backgroundColor: '#FF8C00',
    },
    headerTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 5,
        paddingHorizontal: 20, 
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        width: 30,
        height: 30,
        marginRight: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    closeButton: {
        padding: 5,
    },
    loginArea: {
        paddingVertical: 15,
        paddingHorizontal: 20, 
        alignItems: 'center', 
    },
    welcomeText: {
        fontSize: 14,
        color: '#fff',
        marginBottom: 2,
        alignSelf: 'flex-start',
        paddingHorizontal: 20,
    },
    highlightText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 15,
        paddingHorizontal: 20, 
        marginBottom: 5,
        alignSelf: 'flex-start',
    },
    loginButton: {
        backgroundColor: '#fff',
        borderRadius: 10, 
        padding: 10,
        alignItems: 'center',
        marginTop: 10,
        width: '90%', 
    },
    loginButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FF8C00',
    },
    scrollArea: {
        paddingTop: 0,
    },
    drawerItem: {
        paddingLeft: 0, 
        marginHorizontal: -10,
    },
    itemLabel: {
        fontWeight: 'bold',
        color: '#fff',
        marginLeft: 0,
    }
});
