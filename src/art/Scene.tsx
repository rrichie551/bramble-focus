import React, { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { Scene as SceneT } from '../data/catalog';
import { spikeStar } from './shapes';

/** Full-bleed room background. Drawn in a 400x800 box and cropped to fill. Desk top sits at y = 600. */
export const DESK_Y = 600;

function SceneBase({ scene, width, height }: { scene: SceneT; width: number; height: number }) {
  const w = scene.wall;
  return (
    <Svg width={width} height={height} viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id={`sky-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={scene.sky[0]} />
          <Stop offset="1" stopColor={scene.sky[1]} />
        </LinearGradient>
        <LinearGradient id={`desk-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={scene.desk} />
          <Stop offset="1" stopColor={scene.desk} stopOpacity={0.85} />
        </LinearGradient>
      </Defs>
      <Rect x={-400} y={-200} width={1200} height={1200} fill={w} />
      {/* window */}
      <Rect x={84} y={120} width={232} height={250} rx={18} fill={scene.dark ? '#1A1A2E' : '#FFFFFF'} opacity={0.6} />
      <Rect x={96} y={132} width={208} height={226} rx={12} fill={`url(#sky-${scene.id})`} />
      <Extras scene={scene} />
      <Line x1={200} y1={132} x2={200} y2={358} stroke={w} strokeWidth={8} />
      <Line x1={96} y1={245} x2={304} y2={245} stroke={w} strokeWidth={8} />
      <Rect x={76} y={362} width={248} height={14} rx={7} fill={scene.desk} opacity={0.9} />
      {/* desk */}
      <Rect x={-400} y={DESK_Y} width={1200} height={400} fill={`url(#desk-${scene.id})`} />
      <Rect x={-400} y={DESK_Y} width={1200} height={10} fill="#000" opacity={0.08} />
      <Props scene={scene} />
    </Svg>
  );
}

function Extras({ scene }: { scene: SceneT }) {
  switch (scene.id) {
    case 'rainy':
      return (
        <G opacity={0.7}>
          {Array.from({ length: 22 }).map((_, i) => {
            const x = 104 + ((i * 37) % 196);
            const y = 140 + ((i * 53) % 200);
            return <Line key={i} x1={x} y1={y} x2={x - 5} y2={y + 16} stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />;
          })}
          <Ellipse cx={150} cy={170} rx={50} ry={18} fill="#E3E8EE" opacity={0.7} />
          <Ellipse cx={250} cy={190} rx={46} ry={16} fill="#E3E8EE" opacity={0.6} />
        </G>
      );
    case 'lamp':
      return (
        <G>
          {[[120, 160], [170, 200], [270, 150], [240, 300], [130, 290], [285, 260]].map(([x, y], i) => (
            <Polygon key={i} points={spikeStar(x, y, 2, 6, 4)} fill="#FFF3C4" />
          ))}
          <Path d="M262 172 a26 26 0 1 0 22 36 a20 20 0 1 1 -22 -36z" fill="#FFF0C2" />
        </G>
      );
    case 'snowy':
      return (
        <G>
          <Path d="M96 320 q50 -40 104 -10 q60 -30 104 6 v42 h-208z" fill="#FFFFFF" />
          {Array.from({ length: 18 }).map((_, i) => (
            <Circle key={i} cx={104 + ((i * 41) % 196)} cy={140 + ((i * 67) % 170)} r={2.5 + (i % 3)} fill="#FFFFFF" />
          ))}
        </G>
      );
    case 'autumn':
      return (
        <G>
          <Circle cx={150} cy={300} r={60} fill="#E07B39" opacity={0.85} />
          <Circle cx={260} cy={290} r={50} fill="#D9A53A" opacity={0.85} />
          <Rect x={146} y={300} width={8} height={60} fill="#7A4E2D" />
          <Rect x={256} y={300} width={8} height={60} fill="#7A4E2D" />
        </G>
      );
    case 'meadow':
      return (
        <G>
          <Path d="M96 300 q100 -40 208 0 v58 h-208z" fill="#A9D98A" />
          {[[120, 320], [160, 334], [210, 318], [250, 336], [285, 322]].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={5} fill={i % 2 ? '#F5D04E' : '#F29BB8'} />
          ))}
          <Circle cx={270} cy={170} r={20} fill="#FFE58A" />
        </G>
      );
    case 'library':
      return (
        <G>
          {[0, 1, 2].map((row) => (
            <G key={row}>
              <Rect x={100} y={150 + row * 70} width={200} height={6} fill="#8A5E3F" />
              {Array.from({ length: 10 }).map((_, i) => (
                <Rect key={i} x={106 + i * 19} y={110 + row * 70} width={14} height={40} rx={2} fill={['#B5584B', '#7C9A6B', '#C9A15A', '#5F7D95', '#8E6C9E'][(i + row) % 5]} />
              ))}
            </G>
          ))}
        </G>
      );
    default:
      return (
        <G>
          <Ellipse cx={150} cy={180} rx={40} ry={14} fill="#FFFFFF" opacity={0.85} />
          <Ellipse cx={240} cy={220} rx={34} ry={12} fill="#FFFFFF" opacity={0.7} />
          <Path d="M96 330 q60 -30 120 -6 q50 -20 88 4 v30 h-208z" fill="#A8C98A" opacity={0.9} />
        </G>
      );
  }
}

function Props({ scene }: { scene: SceneT }) {
  const a = scene.accent;
  return (
    <G>
      {/* plant on the left */}
      <G transform="translate(30 500)">
        <Path d="M30 60 q-30 -30 -10 -60 q10 30 10 60z" fill={a} />
        <Path d="M34 60 q20 -40 40 -46 q-10 30 -40 46z" fill={a} opacity={0.85} />
        <Path d="M32 60 q0 -50 8 -70 q6 30 -8 70z" fill={a} opacity={0.7} />
        <Path d="M10 60 h52 l-6 40 h-40z" fill="#C8775A" />
        <Rect x={6} y={56} width={60} height={10} rx={4} fill="#B0634A" />
      </G>
      {/* mug + pencils on the right */}
      <G transform="translate(300 520)">
        <Rect x={10} y={20} width={50} height={60} rx={8} fill={scene.dark ? '#E7D6B8' : '#FFFFFF'} />
        <Path d="M60 34 q20 0 20 16 q0 16 -20 16" stroke={scene.dark ? '#E7D6B8' : '#FFFFFF'} strokeWidth={8} fill="none" />
        <Rect x={10} y={36} width={50} height={10} fill={a} opacity={0.8} />
        <Path d="M24 14 q4 -8 0 -14 M38 14 q4 -8 0 -14" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.5} fill="none" />
      </G>
      {scene.id === 'lamp' || scene.id === 'library' ? (
        <G transform="translate(250 420)">
          <Ellipse cx={60} cy={180} rx={120} ry={30} fill="#F5C76A" opacity={0.18} />
          <Path d="M30 0 h60 l18 50 h-96z" fill="#F5C76A" />
          <Rect x={56} y={50} width={8} height={124} fill="#3A2E28" />
          <Rect x={36} y={170} width={48} height={10} rx={5} fill="#3A2E28" />
        </G>
      ) : null}
      {/* notebook */}
      <G transform="translate(120 690) rotate(-6)">
        <Rect x={0} y={0} width={110} height={70} rx={6} fill="#FFFDF7" />
        <Rect x={0} y={0} width={14} height={70} rx={4} fill={a} />
        {[16, 30, 44].map((y) => <Line key={y} x1={24} y1={y} x2={96} y2={y} stroke="#D9CFC0" strokeWidth={2} />)}
      </G>
    </G>
  );
}

export const SceneArt = memo(SceneBase);
