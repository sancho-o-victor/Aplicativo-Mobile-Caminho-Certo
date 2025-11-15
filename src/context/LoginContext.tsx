// src/context/LoginContext.tsx
import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import LoginModal from '../screens/LoginModal'; // Importa o componente do Modal de Login

// 1. Definição da tipagem do Contexto
interface LoginContextType {
    isModalVisible: boolean;
    showLoginModal: () => void;
    hideLoginModal: () => void;
}

// 2. Criação do Contexto
const LoginContext = createContext<LoginContextType | undefined>(undefined);

// 3. Hook customizado para uso
export const useLogin = (): LoginContextType => {
    const context = useContext(LoginContext);
    if (!context) {
        // Isso lança um erro se o hook for usado fora do Provedor
        throw new Error('useLogin deve ser usado dentro de um LoginProvider');
    }
    return context;
};

// 4. Componente Provedor
interface LoginProviderProps {
    children: ReactNode;
}

/**
 * Provedor de Contexto que gerencia a visibilidade do Modal de Login.
 * Este componente deve envolver o NavigationContainer para que o modal
 * seja renderizado acima de todas as rotas, incluindo o Drawer.
 */
export function LoginProvider({ children }: LoginProviderProps) {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const showLoginModal = () => setIsModalVisible(true);
    const hideLoginModal = () => setIsModalVisible(false);

    // O valor do contexto é memorizado para evitar re-renderizações desnecessárias
    const contextValue = useMemo(() => ({
        isModalVisible,
        showLoginModal,
        hideLoginModal,
    }), [isModalVisible]);

    return (
        <LoginContext.Provider value={contextValue}>
            {children}
            {/* O LoginModal é renderizado AQUI, fora do fluxo de navegação do Drawer,
                garantindo que ele persista mesmo quando o Drawer fechar.
            */}
            <LoginModal 
                isVisible={isModalVisible} 
                onClose={hideLoginModal} 
            />
        </LoginContext.Provider>
    );
}
