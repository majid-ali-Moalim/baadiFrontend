import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeAreaWrapperProps extends ViewProps {
  children: React.ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  style?: any;
  backgroundColor?: string;
}

export const SafeAreaWrapper: React.FC<SafeAreaWrapperProps> = ({
  children,
  edges = ['top', 'bottom', 'left', 'right'],
  style,
  backgroundColor,
  ...rest
}) => {
  const insets = useSafeAreaInsets();

  const getSafeAreaStyle = () => {
    const safeAreaStyle: any = {};

    if (edges.includes('top')) {
      safeAreaStyle.paddingTop = insets.top;
    }

    if (edges.includes('bottom')) {
      safeAreaStyle.paddingBottom = insets.bottom;
    }

    if (edges.includes('left')) {
      safeAreaStyle.paddingLeft = insets.left;
    }

    if (edges.includes('right')) {
      safeAreaStyle.paddingRight = insets.right;
    }

    if (backgroundColor) {
      safeAreaStyle.backgroundColor = backgroundColor;
    }

    return safeAreaStyle;
  };

  return (
    <View style={[styles.container, getSafeAreaStyle(), style]} {...rest}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

// Pre-configured wrapper components for common use cases
export const SafeAreaScreen: React.FC<Omit<SafeAreaWrapperProps, 'edges'>> = (props) => (
  <SafeAreaWrapper edges={['top', 'bottom', 'left', 'right']} {...props} />
);

export const SafeAreaContent: React.FC<Omit<SafeAreaWrapperProps, 'edges'>> = (props) => (
  <SafeAreaWrapper edges={['left', 'right']} {...props} />
);

export const SafeAreaTop: React.FC<Omit<SafeAreaWrapperProps, 'edges'>> = (props) => (
  <SafeAreaWrapper edges={['top']} {...props} />
);

export const SafeAreaBottom: React.FC<Omit<SafeAreaWrapperProps, 'edges'>> = (props) => (
  <SafeAreaWrapper edges={['bottom']} {...props} />
);
