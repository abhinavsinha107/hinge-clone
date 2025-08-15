import React from 'react';
import { View, ViewProps, I18nManager } from 'react-native';
import { useI18n } from '@/hooks/useI18n';

interface RTLViewProps extends ViewProps {
  /**
   * Force a specific direction regardless of language
   */
  forceDirection?: 'ltr' | 'rtl' | 'auto';
  /**
   * Reverse the flex direction when in RTL mode
   */
  reverse?: boolean;
  /**
   * Type of view for automatic RTL handling
   */
  type?: 'row' | 'column' | 'absolute';
}

/**
 * RTL-aware View component that automatically adjusts layout based on language direction
 */
export const RTLView: React.FC<RTLViewProps> = ({
  style,
  forceDirection = 'auto',
  reverse = true,
  type = 'row',
  children,
  ...props
}) => {
  const { isRTL } = useI18n();

  const getFlexDirection = () => {
    if (type === 'column') {
      return 'column';
    }

    const shouldApplyRTL =
      forceDirection === 'rtl' ||
      (forceDirection === 'auto' && isRTL);

    if (shouldApplyRTL && reverse) {
      return 'row-reverse';
    }

    return 'row';
  };

  const getTransformedStyle = () => {
    const styles = Array.isArray(style) ? style : [style];
    const flatStyle = Object.assign({}, ...styles.filter(Boolean));

    // Only transform styles if we're in RTL mode
    if (!isRTL && forceDirection !== 'rtl') {
      return style;
    }

    const transformedStyle: any = { ...flatStyle };

    // Transform margin and padding properties
    if (flatStyle.marginLeft !== undefined) {
      transformedStyle.marginStart = flatStyle.marginLeft;
      delete transformedStyle.marginLeft;
    }
    if (flatStyle.marginRight !== undefined) {
      transformedStyle.marginEnd = flatStyle.marginRight;
      delete transformedStyle.marginRight;
    }
    if (flatStyle.paddingLeft !== undefined) {
      transformedStyle.paddingStart = flatStyle.paddingLeft;
      delete transformedStyle.paddingLeft;
    }
    if (flatStyle.paddingRight !== undefined) {
      transformedStyle.paddingEnd = flatStyle.paddingRight;
      delete transformedStyle.paddingRight;
    }

    // Transform position properties
    if (flatStyle.left !== undefined) {
      transformedStyle.start = flatStyle.left;
      delete transformedStyle.left;
    }
    if (flatStyle.right !== undefined) {
      transformedStyle.end = flatStyle.right;
      delete transformedStyle.right;
    }

    // Apply flex direction if needed
    if (type === 'row' && !transformedStyle.flexDirection) {
      transformedStyle.flexDirection = getFlexDirection();
    }

    return transformedStyle;
  };

  return (
    <View
      {...props}
      style={[
        type === 'row' && { flexDirection: getFlexDirection() },
        getTransformedStyle(),
      ]}
    >
      {children}
    </View>
  );
};

/**
 * Row component with automatic RTL support
 */
export const RTLRow: React.FC<Omit<RTLViewProps, 'type'>> = (props) => (
  <RTLView {...props} type="row" />
);

/**
 * Column component (no RTL transformation needed)
 */
export const RTLColumn: React.FC<Omit<RTLViewProps, 'type' | 'reverse'>> = (props) => (
  <RTLView {...props} type="column" reverse={false} />
);

/**
 * Absolute positioned view with RTL support
 */
export const RTLAbsolute: React.FC<Omit<RTLViewProps, 'type'>> = (props) => (
  <RTLView {...props} type="absolute" />
);

/**
 * Hook to get RTL-aware styles
 */
export const useRTLStyle = (baseStyle: ViewProps['style']) => {
  const { isRTL } = useI18n();

  if (!isRTL || !baseStyle) {
    return baseStyle;
  }

  const styles = Array.isArray(baseStyle) ? baseStyle : [baseStyle];
  const flatStyle = Object.assign({}, ...styles.filter(Boolean));
  const transformedStyle: any = { ...flatStyle };

  // Transform directional properties
  const transformations = {
    marginLeft: 'marginStart',
    marginRight: 'marginEnd',
    paddingLeft: 'paddingStart',
    paddingRight: 'paddingEnd',
    left: 'start',
    right: 'end',
  };

  Object.entries(transformations).forEach(([from, to]) => {
    if (flatStyle[from] !== undefined) {
      transformedStyle[to] = flatStyle[from];
      delete transformedStyle[from];
    }
  });

  // Handle flexDirection
  if (flatStyle.flexDirection === 'row') {
    transformedStyle.flexDirection = 'row-reverse';
  } else if (flatStyle.flexDirection === 'row-reverse') {
    transformedStyle.flexDirection = 'row';
  }

  return transformedStyle;
};

/**
 * Text alignment helper for RTL
 */
export const useRTLTextAlign = (align: 'left' | 'right' | 'center' | 'auto' = 'auto') => {
  const { isRTL } = useI18n();

  if (align === 'center') return 'center';
  if (align === 'auto') return isRTL ? 'right' : 'left';

  if (isRTL) {
    return align === 'left' ? 'right' : 'left';
  }

  return align;
};
