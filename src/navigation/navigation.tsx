import { NavigatorScreenParams } from '@react-navigation/native'; 

// 1. Definição do Parâmetro da Tela Interna do RightDrawer
export type ScheduledArrivalsParams = {
    stopId: string;
    stopName: string;
};

// 2. Definição das Telas do Drawer Direita
// Este é o conjunto de telas que o RightDrawer pode hospedar
export type RightDrawerParamList = {
    // A tela de Chegadas Programadas, que espera os parâmetros da parada
    ScheduledArrivals: ScheduledArrivalsParams; 
    // Adicione outras telas do Drawer Direito aqui, se houver
};

/**
 * Define os parâmetros esperados para as rotas do Drawer Navigator principal.
 */
export type DrawerParamList = {
    MapDrawer: undefined;
    
    // Rotas de Tela Única acessíveis pelo Drawer
    Accessibility: undefined; // Rota de Acessibilidade
    Configurations: undefined; // Nova rota de Configurações
    Messages: undefined; // ✉️ Rota de Mensagens

    // 💡 CORREÇÃO PARA O ERRO: Adiciona a rota RightDrawer, que hospeda a tela ScheduledArrivals
    RightDrawer: NavigatorScreenParams<RightDrawerParamList>;
};

/**
 * Define os parâmetros esperados para as rotas do Stack Navigator principal.
 * As rotas que não esperam parâmetros usam 'undefined'.
 */
export type RootStackParamList = {
    Splash: undefined;
    
    // O 'Map' agora é substituído pelo Drawer
    Drawer: undefined; 
    
    // ⭐ CORRIGIDO: A rota Search agora espera o parâmetro 'initialTab'
    Search: { initialTab: 'Linhas' | 'Rotas' | 'Favoritos' };
    
    // Rotas de Tela única que podem ser navegadas diretamente do Stack (como as rotas do Drawer)
    Accessibility: undefined; 
    Configurations: undefined;
    Messages: undefined; // ✉️ Tipagem para a rota Messages
};
