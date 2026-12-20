import React, { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';
import { spikeStar } from './shapes';

/** Draws a find in a 48x48 box, scaled to `size`. Safe to place inside another <Svg>. */
export function FindArt({ id, size = 48, silhouette = false }: { id: string; size?: number; silhouette?: boolean }) {
  const k = size / 48;
  const c = (color: string) => (silhouette ? '#6B5B4D' : color);
  let body: React.ReactNode;
  switch (id) {
    case 'berry':
      body = (<G><Circle cx={20} cy={28} r={9} fill={c('#D9443F')} /><Circle cx={30} cy={30} r={8} fill={c('#C23733')} /><Circle cx={18} cy={25} r={2} fill="#fff" opacity={silhouette ? 0 : 0.6} /><Path d="M24 18 q4 -8 12 -8 q-2 8 -12 8z" fill={c('#5E9447')} /></G>);
      break;
    case 'acorn':
    case 'golden-acorn': {
      const gold = id === 'golden-acorn';
      body = (<G><Path d="M14 22 q0 18 10 22 q10 -4 10 -22z" fill={c(gold ? '#F2C14E' : '#D9A066')} /><Path d="M11 22 q13 -14 26 0 q-13 4 -26 0z" fill={c(gold ? '#C9931E' : '#7A4E2D')} /><Rect x={23} y={7} width={3} height={8} rx={1.5} fill={c(gold ? '#C9931E' : '#5C3920')} />{gold && !silhouette ? (<G><Polygon points={spikeStar(40, 10, 2, 6, 4)} fill="#FFF3B0" /><Polygon points={spikeStar(8, 34, 1.5, 4.5, 4)} fill="#FFF3B0" /></G>) : null}</G>);
      break;
    }
    case 'oak-leaf':
      body = (<G><Path d="M24 6 q6 4 4 8 q8 -2 8 4 q-6 2 -3 6 q8 0 6 6 q-6 0 -6 4 q4 4 0 6 q-5 -2 -9 2 q-4 -4 -9 -2 q-4 -2 0 -6 q0 -4 -6 -4 q-2 -6 6 -6 q3 -4 -3 -6 q0 -6 8 -4 q-2 -4 4 -8z" fill={c('#E0A33A')} /><Path d="M24 10 v34" stroke={c('#B47A22')} strokeWidth={1.6} /></G>);
      break;
    case 'maple-leaf':
      body = (<G><Polygon points="24,4 28,15 38,11 34,22 44,24 34,30 37,38 26,34 25,44 23,44 22,34 11,38 14,30 4,24 14,22 10,11 20,15" fill={c('#D9533A')} /><Path d="M24 18 v26" stroke={c('#A63A26')} strokeWidth={1.6} /></G>);
      break;
    case 'clover':
    case 'four-leaf': {
      const four = id === 'four-leaf';
      const leaf = (rot: number) => (<Path key={rot} transform={`rotate(${rot} 24 22)`} d="M24 22 q-10 -4 -8 -12 q4 -4 8 2 q4 -6 8 -2 q2 8 -8 12z" fill={c(four ? '#3E9B4F' : '#6BAF5A')} />);
      body = (<G><Path d="M24 22 q4 12 10 20" stroke={c('#4E8A3E')} strokeWidth={2.5} fill="none" strokeLinecap="round" />{(four ? [0, 90, 180, 270] : [0, 120, 240]).map(leaf)}</G>);
      break;
    }
    case 'pebble':
      body = (<G><Ellipse cx={24} cy={28} rx={16} ry={11} fill={c('#A8A29A')} /><Ellipse cx={19} cy={24} rx={6} ry={3} fill="#fff" opacity={silhouette ? 0 : 0.45} /></G>);
      break;
    case 'twig':
      body = (<G><Path d="M8 40 L40 10 M22 27 L18 14 M30 19 L40 22" stroke={c('#8A5A35')} strokeWidth={3.5} strokeLinecap="round" /><Ellipse cx={18} cy={12} rx={4} ry={2.5} fill={c('#7BAA5C')} /></G>);
      break;
    case 'mushroom':
      body = (<G><Rect x={19} y={24} width={10} height={16} rx={4} fill={c('#F5E6CF')} /><Path d="M6 26 q18 -26 36 0z" fill={c('#D9453D')} /><Circle cx={17} cy={19} r={2.5} fill="#fff" opacity={silhouette ? 0 : 1} /><Circle cx={27} cy={15} r={2} fill="#fff" opacity={silhouette ? 0 : 1} /><Circle cx={33} cy={21} r={2.2} fill="#fff" opacity={silhouette ? 0 : 1} /></G>);
      break;
    case 'feather':
      body = (<G><Path d="M38 6 q-24 8 -26 32 q18 -6 26 -32z" fill={c('#5B8FD1')} /><Path d="M38 6 L10 42" stroke={c('#2F5C96')} strokeWidth={2} strokeLinecap="round" /></G>);
      break;
    case 'snail-shell':
      body = (<G><Circle cx={24} cy={26} r={15} fill={c('#E5B27A')} /><Path d="M24 26 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a9 9 0 1 1 -9 -9 a12 12 0 1 1 12 12" stroke={c('#A86E3A')} strokeWidth={2} fill="none" /></G>);
      break;
    case 'pinecone':
      body = (<G><Ellipse cx={24} cy={26} rx={11} ry={16} fill={c('#8C5A34')} />{[14, 20, 26, 32, 38].map((y) => (<Path key={y} d={`M14 ${y} q10 6 20 0`} stroke={c('#5C3920')} strokeWidth={1.8} fill="none" />))}</G>);
      break;
    case 'daisy':
      body = (<G>{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (<Ellipse key={r} cx={24} cy={13} rx={4.5} ry={9} fill={c('#FFFFFF')} stroke={silhouette ? 'none' : '#E8E0D3'} strokeWidth={1} transform={`rotate(${r} 24 24)`} />))}<Circle cx={24} cy={24} r={6} fill={c('#F4C542')} /></G>);
      break;
    case 'blackberry':
      body = (<G>{[[20, 22], [28, 22], [24, 28], [17, 29], [31, 29], [24, 34], [24, 17]].map(([x, y], i) => (<Circle key={i} cx={x} cy={y} r={5} fill={c('#3F2A4F')} />))}<Path d="M24 12 q-6 -6 -12 -2 q6 4 12 2z" fill={c('#5E9447')} /></G>);
      break;
    case 'sea-glass':
      body = (<G><Path d="M12 18 q6 -10 18 -8 q12 6 8 18 q-6 12 -18 10 q-12 -6 -8 -20z" fill={c('#7FC7BE')} opacity={silhouette ? 1 : 0.85} /><Path d="M18 16 q6 -4 12 -2" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={silhouette ? 0 : 0.7} fill="none" /></G>);
      break;
    case 'robin-egg':
      body = (<G><Path d="M24 6 q14 0 14 22 q0 14 -14 14 q-14 0 -14 -14 q0 -22 14 -22z" fill={c('#A9D8E6')} /><Path d="M11 24 l5 -3 l4 4 l5 -4 l5 4 l4 -4 l6 3" stroke={c('#6FA8B8')} strokeWidth={1.8} fill="none" /></G>);
      break;
    case 'mitten':
      body = (<G><Path d="M16 40 v-22 q0 -12 10 -12 q10 0 10 12 v6 q6 -6 8 0 q2 4 -8 10 v6z" fill={c('#C9443E')} /><Rect x={14} y={36} width={24} height={7} rx={3} fill={c('#F6EEE3')} /><Path d="M20 20 l4 4 l4 -4 l4 4" stroke="#fff" strokeWidth={1.6} fill="none" opacity={silhouette ? 0 : 0.8} /></G>);
      break;
    case 'ladybug':
      body = (<G><Circle cx={24} cy={27} r={14} fill={c('#D93B35')} /><Circle cx={24} cy={13} r={6} fill={c('#2B1D14')} /><Path d="M24 14 v27" stroke={c('#2B1D14')} strokeWidth={1.8} /><Circle cx={18} cy={23} r={2.6} fill={c('#2B1D14')} /><Circle cx={30} cy={23} r={2.6} fill={c('#2B1D14')} /><Circle cx={17} cy={32} r={2.2} fill={c('#2B1D14')} /><Circle cx={31} cy={32} r={2.2} fill={c('#2B1D14')} /></G>);
      break;
    case 'star-shard':
      body = (<G><Circle cx={24} cy={24} r={18} fill={c('#FFF3B0')} opacity={silhouette ? 0 : 0.5} /><Polygon points={spikeStar(24, 24, 7, 17, 5)} fill={c('#F5C542')} /></G>);
      break;
    case 'moon-pebble':
      body = (<G><Circle cx={24} cy={24} r={18} fill={c('#E8EEFF')} opacity={silhouette ? 0 : 0.6} /><Path d="M30 8 a16 16 0 1 0 10 26 a13 13 0 1 1 -10 -26z" fill={c('#D8DDF2')} /><Circle cx={20} cy={30} r={2} fill={c('#B9C0DE')} /></G>);
      break;
    case 'burr':
      body = (<G><Polygon points={spikeStar(24, 26, 10, 17, 14)} fill={c('#8FA34A')} /><Circle cx={24} cy={26} r={10} fill={c('#7A8E3B')} /></G>);
      break;
    default:
      body = <Circle cx={24} cy={24} r={12} fill={c('#C9B49A')} />;
  }
  return <G transform={`scale(${k})`}>{body}</G>;
}

export const FindIcon = memo(function FindIcon({ id, size = 48, silhouette }: { id: string; size?: number; silhouette?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <FindArt id={id} size={size} silhouette={silhouette} />
    </Svg>
  );
});
