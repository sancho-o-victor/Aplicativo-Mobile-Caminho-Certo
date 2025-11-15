import React from 'react';
import { View, StyleSheet, Image } from 'react-native';

interface StopMarkerIconProps {
  // A cor padrão será 'FF8C00' (Laranja Escuro)
  color?: string;
  // O path da imagem é passado como prop para flexibilidade
  iconSource: any; 
}

/**
 * Componente que renderiza o ícone de parada customizado (balão laranja).
 */
const StopMarkerIcon: React.FC<StopMarkerIconProps> = ({ color = '#FF8C00', iconSource }) => {
  return (
    <View style={styles.container}>
      {/* O Balão Redondo Principal */}
      <View style={[styles.bubble, { backgroundColor: color }]}>
        {/* Ícone interno (Caminho Certo) */}
        <Image 
          source={iconSource}
          style={styles.icon}
          resizeMode="contain"
        />
      </View>
      {/* O Triângulo/Ponta que Aponta para o Destino */}
      <View style={[styles.arrow, { borderTopColor: color }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  bubble: {
    width: 38,
    height: 38,
    borderRadius: 19, // Torna-o perfeitamente redondo
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  icon: {
    width: 28, // Tamanho do ícone interno
    height: 28,
  },
  arrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10, // Altura da ponta
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1, // Ajuste para alinhar com o balão
  },
});

export default StopMarkerIcon;
