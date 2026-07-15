import React, { forwardRef, useImperativeHandle } from 'react';
import { View, Text } from 'react-native';

const MapView = forwardRef(({ children, style }: any, ref: any) => {
  useImperativeHandle(ref, () => ({
    animateToRegion: () => {},
    animateCamera: () => {},
  }));

  return (
    <View style={[style, { backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ color: '#666', fontWeight: 'bold' }}>Mapa (Não suportado na Web)</Text>
      {/* Na apresentação via web, mostramos apenas um placeholder para evitar o crash do react-native-maps */}
    </View>
  );
});

export const Marker = () => null;
export const Polyline = () => null;

export default MapView;
