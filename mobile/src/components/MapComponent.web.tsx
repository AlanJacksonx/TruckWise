import React, { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';

const MapView = forwardRef(({ initialRegion, style }: any, ref: any) => {
  useImperativeHandle(ref, () => ({
    animateToRegion: () => {},
    animateCamera: () => {},
  }));

  const lat = initialRegion?.latitude ?? -6.2605;
  const lng = initialRegion?.longitude ?? -36.5164;
  const delta = 0.03;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <View style={[style, { backgroundColor: '#121214', overflow: 'hidden' }]}>
      <iframe
        title="TruckWise GPS Map"
        src={src}
        style={{
          width: '100%',
          height: '100%',
          border: 0,
          filter: 'invert(90%) hue-rotate(180deg) brightness(88%) contrast(105%)',
        }}
      />
    </View>
  );
});

export const Marker = () => null;
export const Polyline = () => null;

export default MapView;
