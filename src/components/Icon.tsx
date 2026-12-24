import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'plus'
  | 'search'
  | 'back'
  | 'close'
  | 'check'
  | 'cards'
  | 'lock'
  | 'scan'
  | 'keyboard'
  | 'torch'
  | 'sun'
  | 'sunDim'
  | 'edit'
  | 'trash'
  | 'image'
  | 'qr'
  | 'barcode'
  | 'cloud'
  | 'share'
  | 'download'
  | 'info'
  | 'clipboard';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
}

/** Icone a tratto (24×24), decorative: l'etichetta accessibile va sull'elemento interattivo. */
export function Icon({ name, size = 20, color, strokeWidth = 2 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    // Le prop di accessibilità stanno sulla View: react-native-svg sul web passa al <svg> del DOM
    // le prop che non conosce (es. accessible={false} → warning di React).
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {renderGlyph(name, common)}
      </Svg>
    </View>
  );
}

type Common = {
  stroke: string;
  strokeWidth: number;
  strokeLinecap: 'round';
  strokeLinejoin: 'round';
  fill: string;
};

function renderGlyph(name: IconName, p: Common) {
  switch (name) {
    case 'plus':
      return <Path d="M12 5v14M5 12h14" {...p} />;
    case 'search':
      return (
        <>
          <Circle cx={11} cy={11} r={7} {...p} />
          <Path d="m20 20-3.5-3.5" {...p} />
        </>
      );
    case 'back':
      return <Path d="M15 18l-6-6 6-6" {...p} />;
    case 'close':
      return <Path d="M18 6 6 18M6 6l12 12" {...p} />;
    case 'check':
      return <Path d="M20 6 9 17l-5-5" {...p} />;
    case 'cloud':
      return <Path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" {...p} />;
    case 'cards':
      return (
        <>
          <Rect x={3} y={7} width={15} height={11} rx={2} {...p} />
          <Path d="M7 4h12a2 2 0 0 1 2 2v9" {...p} />
        </>
      );
    case 'lock':
      return (
        <>
          <Rect x={5} y={11} width={14} height={10} rx={2} {...p} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" {...p} />
        </>
      );
    case 'scan':
      return (
        <Path
          d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10"
          {...p}
        />
      );
    case 'keyboard':
      return (
        <>
          <Rect x={2} y={6} width={20} height={12} rx={2} {...p} />
          <Path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" {...p} />
        </>
      );
    case 'torch':
      return <Path d="M8 2h8l-1 6H9L8 2zM9 8h6v4l-1 10h-4L9 12V8zM12 13v3" {...p} />;
    case 'sun':
      return (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            {...p}
          />
        </>
      );
    case 'sunDim':
      return (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path
            d="M12 5v.01M12 19v.01M5 12h.01M19 12h.01M7 7h.01M17 17h.01M7 17h.01M17 7h.01"
            {...p}
          />
        </>
      );
    case 'edit':
      return <Path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" {...p} />;
    case 'trash':
      return (
        <Path
          d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"
          {...p}
        />
      );
    case 'image':
      return (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} {...p} />
          <Circle cx={8.5} cy={8.5} r={1.5} {...p} />
          <Path d="m21 15-5-5L5 21" {...p} />
        </>
      );
    case 'qr':
      return (
        <>
          <Rect x={3} y={3} width={7} height={7} rx={1} {...p} />
          <Rect x={14} y={3} width={7} height={7} rx={1} {...p} />
          <Rect x={3} y={14} width={7} height={7} rx={1} {...p} />
          <Path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" {...p} />
        </>
      );
    case 'barcode':
      return <Path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14" {...p} />;
    case 'share':
      return <Path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" {...p} />;
    case 'download':
      return <Path d="M12 3v12M7 10l5 5 5-5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" {...p} />;
    case 'clipboard':
      return (
        <>
          <Rect x={8} y={2} width={8} height={4} rx={1} {...p} />
          <Path
            d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
            {...p}
          />
        </>
      );
    case 'info':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 11v5M12 8h.01" {...p} />
        </>
      );
  }
}
