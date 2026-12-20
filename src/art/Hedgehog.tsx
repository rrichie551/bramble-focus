import React, { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Polygon } from 'react-native-svg';
import { Coat } from '../data/catalog';
import { FindArt } from './Finds';

export type Pose = 'awake' | 'curled' | 'happy' | 'sad';

/** Zig-zag spine outline around (cx, cy) from angle a0 to a1 (degrees, 0 = right, clockwise). */
export function spikePoints(cx: number, cy: number, inner: number, outer: number, a0: number, a1: number, count: number): string {
  const pts: string[] = [];
  const step = (a1 - a0) / (count * 2);
  for (let i = 0; i <= count * 2; i++) {
    const a = ((a0 + step * i) * Math.PI) / 180;
    const r = i % 2 === 0 ? inner : outer;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const SPECKS: [number, number][] = [
  [120, 52], [150, 70], [96, 48], [168, 104], [140, 92], [112, 74], [158, 132],
];

interface Props {
  coat: Coat;
  pose?: Pose;
  size: number;
  findId?: string;
}

function HedgehogBase({ coat, pose = 'awake', size, findId }: Props) {
  if (pose === 'curled') {
    return (
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="Hedgehog curled up asleep">
        <Ellipse cx={100} cy={178} rx={62} ry={9} fill="#000" opacity={0.08} />
        <Polygon points={spikePoints(102, 112, 58, 78, 0, 360, 22)} fill={coat.spinesDark} />
        <Polygon points={spikePoints(102, 112, 52, 70, 8, 368, 22)} fill={coat.spines} />
        <Circle cx={102} cy={112} r={56} fill={coat.spines} />
        {coat.specks && SPECKS.map(([x, y], i) => <Circle key={i} cx={x - 6} cy={y + 8} r={2.2} fill={coat.specks} />)}
        <Path d="M70 92 q10 -10 22 -12 M98 74 q12 -4 24 2 M128 84 q10 6 14 16" stroke={coat.spinesDark} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
        {/* little face tucked in at the bottom */}
        <Ellipse cx={74} cy={146} rx={30} ry={22} fill={coat.face} />
        <Ellipse cx={52} cy={152} rx={14} ry={10} fill={coat.face} />
        <Circle cx={40} cy={151} r={5} fill="#2B1D14" />
        <Path d="M66 140 q6 5 12 0" stroke="#2B1D14" strokeWidth={3} strokeLinecap="round" fill="none" />
        <Ellipse cx={80} cy={152} rx={7} ry={4.5} fill={coat.blush} opacity={0.65} />
        <Ellipse cx={92} cy={163} rx={9} ry={6} fill={coat.body} />
      </Svg>
    );
  }

  const happy = pose === 'happy';
  const sad = pose === 'sad';
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel={happy ? 'Happy hedgehog with a find' : 'Hedgehog'}>
      <Ellipse cx={100} cy={182} rx={66} ry={9} fill="#000" opacity={0.08} />
      {/* spines */}
      <Polygon points={spikePoints(112, 112, 62, 84, 150, 400, 16)} fill={coat.spinesDark} />
      <Polygon points={spikePoints(112, 112, 56, 76, 158, 408, 16)} fill={coat.spines} />
      <Circle cx={112} cy={112} r={62} fill={coat.spines} />
      {coat.specks && SPECKS.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2.4} fill={coat.specks} />)}
      <Path d="M112 60 q14 -2 26 8 M144 82 q10 10 12 22 M100 70 q-8 4 -14 12" stroke={coat.spinesDark} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.45} />
      {/* body + belly */}
      <Ellipse cx={104} cy={136} rx={58} ry={44} fill={coat.body} />
      <Ellipse cx={92} cy={146} rx={36} ry={30} fill={coat.face} opacity={0.75} />
      {/* feet */}
      <Ellipse cx={74} cy={176} rx={14} ry={7} fill={coat.spinesDark} opacity={0.55} />
      <Ellipse cx={124} cy={178} rx={14} ry={7} fill={coat.spinesDark} opacity={0.55} />
      {/* face */}
      <Ellipse cx={80} cy={112} rx={40} ry={34} fill={coat.face} />
      <Ellipse cx={50} cy={120} rx={20} ry={14} fill={coat.face} />
      <Circle cx={33} cy={117} r={6.5} fill="#2B1D14" />
      <Circle cx={31} cy={115} r={1.8} fill="#fff" opacity={0.8} />
      {/* ear */}
      <Circle cx={96} cy={80} r={10} fill={coat.body} />
      <Circle cx={96} cy={81} r={5} fill={coat.blush} opacity={0.7} />
      {/* eye */}
      {happy ? (
        <Path d="M60 104 q7 -8 14 0" stroke="#2B1D14" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      ) : sad ? (
        <G>
          <Path d="M60 100 q7 4 14 1" stroke="#2B1D14" strokeWidth={3} strokeLinecap="round" fill="none" />
          <Circle cx={67} cy={107} r={4.5} fill="#2B1D14" />
        </G>
      ) : (
        <G>
          <Circle cx={67} cy={104} r={6} fill="#2B1D14" />
          <Circle cx={69} cy={102} r={2} fill="#fff" />
        </G>
      )}
      {/* mouth + blush */}
      <Path d={sad ? 'M46 134 q6 -4 12 0' : 'M46 131 q6 5 12 0'} stroke="#2B1D14" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Ellipse cx={76} cy={122} rx={9} ry={5.5} fill={coat.blush} opacity={0.6} />
      {/* paw */}
      <Ellipse cx={64} cy={152} rx={10} ry={7} fill={coat.body} />
      {findId ? (
        <G transform="translate(112 26) rotate(12)">
          <FindArt id={findId} size={58} />
        </G>
      ) : null}
    </Svg>
  );
}

export const Hedgehog = memo(HedgehogBase);
