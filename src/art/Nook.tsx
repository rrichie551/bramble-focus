import React, { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Nook } from '../data/catalog';

/** The bed Bramble sits in. 200x90 box; the hedgehog sits on top around y = 20. */
function NookBase({ nook, width }: { nook: Nook; width: number }) {
  const [c1, c2] = nook.colors;
  let art: React.ReactNode;
  switch (nook.id) {
    case 'basket':
      art = (<G><Ellipse cx={100} cy={30} rx={92} ry={18} fill={c2} /><Path d="M8 30 q8 54 92 54 q84 0 92 -54z" fill={c1} />{[24, 44, 64].map((y) => <Path key={y} d={`M14 ${y} q86 24 172 0`} stroke={c2} strokeWidth={4} fill="none" opacity={0.7} />)}</G>);
      break;
    case 'leaf-pile':
      art = (<G>{[[30, 50, c1], [70, 40, c2], [110, 46, '#E8B53E'], [150, 42, c1], [175, 54, c2], [55, 62, '#E8B53E'], [130, 64, c2], [95, 70, c1]].map(([x, y, col], i) => (<Ellipse key={i} cx={x as number} cy={y as number} rx={34} ry={14} fill={col as string} transform={`rotate(${(i * 23) % 40 - 20} ${x} ${y})`} />))}</G>);
      break;
    case 'books':
      art = (<G><Rect x={18} y={56} width={164} height={26} rx={4} fill={c2} /><Rect x={28} y={32} width={146} height={24} rx={4} fill={c1} /><Rect x={14} y={10} width={170} height={22} rx={4} fill="#D9B45A" /><Rect x={14} y={18} width={170} height={4} fill="#fff" opacity={0.4} /></G>);
      break;
    case 'mushroom-cap':
      art = (<G><Rect x={70} y={44} width={60} height={42} rx={14} fill={c2} /><Path d="M4 50 q96 -70 192 0 q-96 12 -192 0z" fill={c1} /><Circle cx={60} cy={30} r={7} fill="#fff" /><Circle cx={110} cy={22} r={6} fill="#fff" /><Circle cx={150} cy={34} r={6} fill="#fff" /></G>);
      break;
    case 'cloud':
      art = (<G><Ellipse cx={100} cy={56} rx={92} ry={26} fill={c2} /><Circle cx={60} cy={40} r={30} fill={c1} /><Circle cx={105} cy={30} r={36} fill={c1} /><Circle cx={150} cy={42} r={28} fill={c1} /><Ellipse cx={100} cy={56} rx={88} ry={20} fill={c1} /></G>);
      break;
    default: // teacup
      art = (<G><Ellipse cx={100} cy={84} rx={86} ry={8} fill={c2} opacity={0.6} /><Path d="M14 22 h172 q-6 58 -86 58 q-80 0 -86 -58z" fill={c1} /><Ellipse cx={100} cy={22} rx={86} ry={12} fill={c2} opacity={0.5} /><Path d="M184 32 q24 0 20 20 q-4 16 -28 14" stroke={c1} strokeWidth={10} fill="none" /><Path d="M30 44 q70 20 140 0" stroke={c2} strokeWidth={5} fill="none" /></G>);
  }
  return (
    <Svg width={width} height={width * 0.45} viewBox="0 0 210 90">
      {art}
    </Svg>
  );
}

export const NookArt = memo(NookBase);
