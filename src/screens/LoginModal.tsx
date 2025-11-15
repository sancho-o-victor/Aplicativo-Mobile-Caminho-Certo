import React from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TouchableOpacity, 
    Image, // Mantido caso o Image seja usado em outro lugar, mas removido do cabeçalho
    Dimensions,
    Alert
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';

// Pega a altura e largura da tela para o modal cobrir tudo
const { height, width } = Dimensions.get('window');

interface LoginModalProps {
    isVisible: boolean;
    onClose: () => void;
}

/**
 * Componente de Modal de Login que aparece sobre o Drawer.
 * É essencialmente uma tela com fundo semi-transparente.
 */
export default function LoginModal({ isVisible, onClose }: LoginModalProps) {
    if (!isVisible) {
        return null;
    }

    // Funções placeholder para os botões sociais
    const handleLogin = (provider: string) => {
        Alert.alert("Ação Pendente", `Login com ${provider} a ser implementado.`);
        // onClose(); // Fecharia o modal após a tentativa de login real
    };

    return (
        // O container principal com a opacidade no fundo laranja
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                
                {/* Cabeçalho APENAS com o Botão de Fechar, sem logo ou título */}
                <SafeAreaView style={styles.header}>
                    {/* Botão "Agora não" que fecha o modal, agora no canto superior direito */}
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>Agora não</Text>
                    </TouchableOpacity>
                </SafeAreaView>

                {/* Área de Mensagem e Botões */}
                <View style={styles.body}>
                    <Text style={styles.highlightText}>
                        Está no Caminho!
                    </Text>
                    <Text style={styles.infoText}>
                        Faça login para favoritar as linhas e pontos de ônibus mais frequentados no seu dia-a-dia.
                    </Text>

                    {/* Botões Sociais */}
                    <TouchableOpacity 
                        style={[styles.socialButton, styles.facebookButton]} 
                        onPress={() => handleLogin('Facebook')}
                    >
                        {/* Ícone posicionado absolutamente à esquerda */}
                        <View style={styles.iconWrapper}>
                            <FontAwesome5 name="facebook" size={20} color="#fff" />
                        </View>
                        <Text style={styles.socialButtonText}>Entre com Facebook</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={[styles.socialButton, styles.googleButton]} 
                        onPress={() => handleLogin('Google')}
                    >
                        {/* Ícone posicionado absolutamente à esquerda */}
                        <View style={styles.iconWrapper}>
                            {/* Ícone do Google. O ícone do FontAwesome não é nativo, mas funciona bem */}
                            <FontAwesome5 name="google" size={20} color="#4285F4" /> 
                        </View>
                        <Text style={styles.googleButtonText}>Entre com Google</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={[styles.socialButton, styles.appleButton]} 
                        onPress={() => handleLogin('Apple')}
                    >
                        {/* Ícone posicionado absolutamente à esquerda */}
                        <View style={styles.iconWrapper}>
                            <Ionicons name="logo-apple" size={20} color="#fff" />
                        </View>
                        <Text style={styles.socialButtonText}>Entre com Apple</Text>
                    </TouchableOpacity>
                </View>

                {/* Termos de Uso */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Ao continuar você concorda com nossos 
                        <Text style={styles.footerLink}> Termos de Uso </Text>
                        e 
                        <Text style={styles.footerLink}> Política de Privacidade</Text>
                    </Text>
                </View>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    // Ocupa toda a tela, com fundo laranja e opacidade (0.95)
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width,
        height: height,
        backgroundColor: '#FF8C00', // Laranja do app com alta opacidade
        justifyContent: 'flex-start', // Começa do topo
        alignItems: 'center',
        zIndex: 1000, // Garante que fique acima de todo o Drawer
    },
    modalContent: {
        flex: 1,
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        // Mantém a flex-end para alinhar o botão "Agora não" à direita
        justifyContent: 'flex-end', 
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    closeButton: {
        padding: 5,
    },
    closeButtonText: {
        color: '#000', // Preto para o "Agora não"
        fontSize: 14,
        fontWeight: 'bold',
        paddingHorizontal: 8,
    },
    body: {
        flex: 1,
        paddingHorizontal: 50,
        paddingVertical: 50,
        alignItems: 'center',
    },
    highlightText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffffff', // Preto
        marginBottom: 5,
        textAlign: 'center',
    },
    infoText: {
        fontSize: 16,
        color: '#fff', // Branco
        textAlign: 'center',
        marginBottom: 30,
    },
    // --- Botões Sociais ---
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        // ⭐ ALTERAÇÃO: Centraliza o texto. O ícone é posicionado absolutamente.
        justifyContent: 'center', 
        width: '100%',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
        // É importante que o 'socialButton' tenha 'position: relative' para o 'iconWrapper' funcionar
        position: 'relative', 
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3.84,
        elevation: 5,
    },
    // ⭐ NOVO: Wrapper para o ícone com posicionamento absoluto
    iconWrapper: {
        position: 'absolute',
        left: 15, // Define o padding interno de 15px na esquerda
        top: '130%', // Alinha verticalmente ao centro
        transform: [{ translateY: -10 }], // Ajuste baseado no tamanho (size={20}), puxa 1/2 do tamanho para cima
    },
    facebookButton: {
        backgroundColor: '#4267B2', // Azul Facebook
    },
    googleButton: {
        backgroundColor: '#fff', // Branco Google
        borderWidth: 1,
        borderColor: '#ccc',
    },
    appleButton: {
        backgroundColor: '#000', // Preto Apple
    },
    // Removido o marginLeft dos textos, pois o ícone está fora do fluxo e o texto está centralizado
    socialButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000', // Preto para o Google
    },
    // --- Footer ---
    footer: {
        paddingHorizontal: 30,
        paddingBottom: 20,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: '#462626ff',
        textAlign: 'center',
    },
    footerLink: {
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    }
});
