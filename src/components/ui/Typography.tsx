import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '@contexts/ThemeContext';
import { FONTS } from '@constants/theme';

interface TypographyProps extends TextProps {
    variant?: keyof typeof FONTS;
    color?: string;
}

export const Typography: React.FC<TypographyProps> = React.memo(({
    variant = 'regular',
    color,
    style,
    children,
    numberOfLines,
    ...props
}) => {
    const { theme } = useTheme();
    const fontStyle = FONTS[variant] || FONTS.regular;

    return (
        <Text
            numberOfLines={numberOfLines}
            style={[
                fontStyle,
                { color: color || theme.text },
                style,
            ]}
            {...props}
        >
            {children}
        </Text>
    );
});