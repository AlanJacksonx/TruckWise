export type ThemeColors = {
  background: string;
  surface: string;
  surfaceHighlight: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  border: string;
  status: {
    success: string;
    warning: string;
    danger: string;
  };
};

export const darkTheme: ThemeColors = {
  background: '#000000',
  surface: '#121214',
  surfaceHighlight: '#29292E',
  text: '#FFFFFF',
  textMuted: '#A8A8B3',
  primary: '#00DB99',
  primaryHover: '#00875F',
  border: '#29292E',
  status: {
    success: '#04D361',
    warning: '#FBA94C',
    danger: '#F75A68'
  }
};

export const lightTheme: ThemeColors = {
  background: '#F2F2FA',
  surface: '#FFFFFF',
  surfaceHighlight: '#E1E1E6',
  text: '#121214',
  textMuted: '#7C7C8A',
  primary: '#00B37E',
  primaryHover: '#00875F',
  border: '#E1E1E6',
  status: {
    success: '#04D361',
    warning: '#E88B12',
    danger: '#E53E3E'
  }
};

export const themes = {
  dark: darkTheme,
  light: lightTheme
};

// Fallback legacy colors to not break existing screens before migration
export const colors = darkTheme;
