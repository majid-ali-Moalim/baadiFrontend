// Additional CSS types for NativeWind compatibility
export interface NativeWindCSS extends CSSProperties {
  // NativeWind specific properties
  container?: string;
  screens?: string;
  theme?: string;

  // Responsive design helpers
  sm?: CSSProperties;
  md?: CSSProperties;
  lg?: CSSProperties;
  xl?: CSSProperties;
  '2xl'?: CSSProperties;

  // Dark mode support
  dark?: CSSProperties;

  // Platform specific
  ios?: CSSProperties;
  android?: CSSProperties;
  web?: CSSProperties;
}
