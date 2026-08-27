import React from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';
import { useTheme } from '@contexts/ThemeContext';

export interface ShopInputProps extends TextInputProps {}

export const ShopInput: React.FC<ShopInputProps> = React.memo(({ style, ...props }) => {
  const { theme } = useTheme();

  return (
    <TextInput
      placeholderTextColor={theme.textLight || '#94A3B8'}
      style={[
        styles.input,
        {
          backgroundColor: theme.surface || '#FFFFFF',
          borderColor: theme.border || '#CBD5E1',
          color: theme.text || '#000000',
        },
        style,
      ]}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
});
