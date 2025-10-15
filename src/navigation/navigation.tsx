// src/navigation/navigation.tsx

// 1. Tipagem para as telas DENTRO do Drawer
export type DrawerParamList = {
    MapDrawer: undefined;
    // Aqui você adicionaria outras telas do Drawer (ex: Ajuda, Perfil)
};

// 2. Tipagem para a Navegação Principal (Stack)
export type RootStackParamList = {
    Splash: undefined;
    // O 'Map' agora é substituído pelo Drawer
    Drawer: undefined; 
};