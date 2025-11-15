import React, { useState, useEffect } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TouchableOpacity, 
    TextInput,
    Dimensions,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// ⭐ Importa useRoute e tipagem para acessar os parâmetros da navegação
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const MAIN_COLOR = '#FF8C00';
const PRIMARY_TEXT_COLOR = '#000';
const WHITE_COLOR = '#fff';

// Definição dos tipos de aba
type SearchTab = 'Linhas' | 'Rotas' | 'Favoritos';

// ⭐ Definição da tipagem do Root Stack e da rota 'Search'
// Isso é essencial para que o TypeScript saiba que a rota 'Search' pode receber 'initialTab'.
type RootStackParamList = {
    // A propriedade 'Search' agora espera um objeto com 'initialTab' opcional
    Search: { initialTab?: SearchTab }; 
    // Adicione outras rotas se necessário (ex: MapDrawer: undefined)
};

type SearchScreenRouteProp = RouteProp<RootStackParamList, 'Search'>;


/**
 * Componente que representa a tela de busca principal do aplicativo,
 * onde o usuário pode procurar por linhas, rotas ou acessar favoritos.
 */
export default function SearchScreen() {
    // Hook para obter o objeto de navegação
    const navigation = useNavigation();
    
    // ⭐ Hook para obter o objeto de rota (com os parâmetros)
    const route = useRoute<SearchScreenRouteProp>();

    // Estado inicial: 'Linhas' como padrão, mas será sobrescrito pelo useEffect
    const [activeTab, setActiveTab] = useState<SearchTab>('Linhas');
    const [searchText, setSearchText] = useState('');

    // ⭐ NOVO: Efeito para ler o parâmetro da rota e definir a aba inicial
    useEffect(() => {
        // Acessa o parâmetro 'initialTab'
        const initialTabFromParams = route.params?.initialTab;

        // Se um parâmetro válido foi passado ('Linhas' ou 'Rotas'), atualiza a aba ativa
        if (initialTabFromParams && (initialTabFromParams === 'Linhas' || initialTabFromParams === 'Rotas')) {
            console.log(`Definindo aba inicial para: ${initialTabFromParams}`);
            setActiveTab(initialTabFromParams);
        }
    }, [route.params?.initialTab]); // O useEffect roda sempre que o parâmetro 'initialTab' muda

    // Função para voltar à tela anterior no Stack Navigator (MapScreen)
    const handleGoBack = () => {
        navigation.goBack(); 
    };

    /**
     * Componente de uma aba de navegação customizada com o novo estilo.
     * @param tabName Nome da aba.
     */
    const TabButton: React.FC<{ tabName: SearchTab }> = ({ tabName }) => {
        const isActive = activeTab === tabName;
        return (
            <TouchableOpacity
                style={[
                    styles.tabButton,
                    // Fundo Laranja e Borda Arredondada SÓ QUANDO ATIVO
                    isActive ? styles.activeTabBackground : styles.inactiveTabBackground
                ]}
                onPress={() => setActiveTab(tabName)}
            >
                <Text style={[
                    styles.tabText,
                    // Texto Branco QUANDO ATIVO, Texto Laranja QUANDO INATIVO
                    isActive ? styles.activeTabText : styles.inactiveTabText
                ]}>
                    {tabName}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            
            {/* Barra superior para acomodar o botão Voltar (semelhante ao header da SettingsScreen) */}
            <SafeAreaView style={styles.topBar}>
                <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
                    {/* Seta Laranja */}
                    <Ionicons name="arrow-back" size={28} color={MAIN_COLOR} /> 
                </TouchableOpacity>
            </SafeAreaView>


            {/* Área de Conteúdo Centralizada */}
            <View style={styles.mainContentArea}>
                
                {/* Bloco de Título e Subtítulo (Centralizado) */}
                <View style={styles.titleBlock}>
                    <Text style={styles.headerTitle}>
                        Busca
                    </Text>
                    <Text style={styles.headerSubtitle}>
                        Escolha abaixo a opção desejada
                    </Text>
                </View>
                
                {/* Contêiner das Abas */}
                <View style={styles.tabsContainer}>
                    <TabButton tabName="Linhas" />
                    <TabButton tabName="Rotas" />
                    <TabButton tabName="Favoritos" />
                </View>

                {/* Campo de Pesquisa */}
                <View style={styles.searchBar}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Para onde deseja ir?"
                        placeholderTextColor="#999"
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                    {/* Lupa Laranja Justificada à Direita */}
                    <TouchableOpacity style={styles.searchIcon}>
                        <Ionicons name="search" size={24} color={MAIN_COLOR} />
                    </TouchableOpacity>
                </View>
                
                {/* Área de Resultados (Placeholder) */}
                <View style={styles.resultsContainer}>
                    <Text style={styles.contentText}>
                        Mostrando resultados para: {activeTab}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WHITE_COLOR,
    },
    // Barra superior para acomodar o botão Voltar (semelhante ao header da SettingsScreen)
    topBar: {
        backgroundColor: WHITE_COLOR, 
        paddingTop: Platform.OS === 'android' ? 10 : 0, // Ajuste para Android
    },
    // Botão de Voltar: Posição relativa, não absoluta, dentro do topBar
    backButton: {
        padding: 10,
        paddingLeft: 20, // Ajuste para encostar na borda esquerda
    },
    
    mainContentArea: {
        flex: 1,
        paddingHorizontal: 20,
    },
    
    // Bloco que contém "Busca" e o subtítulo (para centralizar)
    titleBlock: {
        alignItems: 'center',
        marginTop: 10, 
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: MAIN_COLOR, // Laranja
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 14,
        color: PRIMARY_TEXT_COLOR, 
        textAlign: 'center',
        marginTop: 5,
    },
    // --- Abas de Navegação ---
    tabsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: 15, 
        marginHorizontal: 10,
    },
    tabButton: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20, 
        marginHorizontal: 5,
        alignItems: 'center',
    },
    // ⭐ AJUSTE DE SOMBRA: Aumentando a visibilidade
    activeTabBackground: {
        backgroundColor: MAIN_COLOR, 
        // Propriedades de Sombra para iOS
        shadowColor: '#000', // Sombra preta para alto contraste
        shadowOffset: { width: 0, height: 2 }, // Deslocamento maior para baixo
        shadowOpacity: 0.3, // Opacidade maior
        shadowRadius: 6, // Raio maior
        // Propriedade de Elevação para Android
        elevation: 12, // Elevação maior
    },
    inactiveTabBackground: {
        backgroundColor: 'transparent', 
    },
    tabText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    activeTabText: {
        color: WHITE_COLOR, 
    },
    inactiveTabText: {
        color: MAIN_COLOR, 
    },
    // --- Barra de Pesquisa ---
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between', 
        backgroundColor: WHITE_COLOR, 
        borderRadius: 25, 
        width: '100%',
        paddingHorizontal: 20,
        paddingVertical: 5,
        marginTop: 20, 
        marginBottom: 20,
        borderWidth: 1, 
        borderColor: '#ccc',
        
        // Sombra leve para destacar
        shadowColor: PRIMARY_TEXT_COLOR,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: PRIMARY_TEXT_COLOR,
        height: 40,
    },
    searchIcon: {
        padding: 5,
    },
    // --- Área de Resultados ---
    resultsContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    contentText: {
        fontSize: 16,
        color: '#666',
        marginTop: 20,
    }
});
