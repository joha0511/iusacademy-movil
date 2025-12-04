import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

type Props = {
  height?: number;
  mainColor?: string;
  accentColor?: string;
};

const { width } = Dimensions.get('window');

export default function BlobHeader({
  height = 220,
  mainColor = '#101010',    // negro por defecto
  accentColor = '#FF8A4C',  // naranja por defecto
}: Props) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 375 220"
        preserveAspectRatio="none" // 🔹 estira el blob al ancho exacto
      >
        {/* Blob principal (negro) */}
        <Path
          d="
            M0,0 
            L375,0 
            L375,60 
            C310,85 290,115 235,120
            C170,126 120,110 75,145
            C40,172 10,180 0,180
            Z
          "
          fill={mainColor}
        />

        {/* Blob secundario (naranja) */}
        <Path
          d="
            M260,35
            C305,20 345,25 375,40
            L375,110
            C340,105 315,95 295,85
            C275,75 262,58 260,35
            Z
          "
          fill={accentColor}
          opacity={0.95}
        />

        {/* Puntitos decorativos */}
        <Circle cx="30" cy="95" r="4" fill={accentColor} opacity="0.7" />
        <Circle cx="50" cy="115" r="3" fill={accentColor} opacity="0.5" />
        <Circle cx="345" cy="95" r="3" fill={accentColor} opacity="0.5" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute', // 🔹 se pega arriba
    top: 0,
    left: 0,
    right: 0,
    width: width,
    overflow: 'hidden',
  },
});
