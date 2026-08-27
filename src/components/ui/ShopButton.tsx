import React from 'react';
import { Pressable, Text, PressableProps, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@contexts/ThemeContext';

interface ShopButtonProps extends PressableProps {
    title: string;
    variant?: 'primary' | 'outline' | 'danger';
    isLoading?: boolean;
}

export const ShopButton: React.FC<ShopButtonProps> = React.memo(({
    title,
    variant = 'primary',
    isLoading = false,
    disabled,
    style,
    ...props
}) => {
    const { theme } = useTheme();

    let bgColor = theme.primary;
    let textColor = '#FFFFFF';
    let borderWidth = 0;

    if (variant === 'outline') {
        bgColor = 'transparent';
        textColor = theme.primary;
        borderWidth = 1;
    } else if (variant === 'danger') {
        bgColor = theme.error;
    }

    const isBtnDisabled = disabled || isLoading;

    return (
        <Pressable
            disabled={isBtnDisabled}
            style={({ pressed }) => [
                styles.btn,
                { backgroundColor: bgColor, borderColor: theme.primary, borderWidth },
                { opacity: pressed || isBtnDisabled ? 0.6 : 1 },
                style as any,
            ]}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator color={textColor} size="small" />
            ) : (
                <Text style={{ color: textColor, fontWeight: 'bold' }}>{title}</Text>
            )}
        </Pressable>
    );
});

const styles = StyleSheet.create({
    btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});