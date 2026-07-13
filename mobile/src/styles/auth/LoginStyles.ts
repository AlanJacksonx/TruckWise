import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getLoginStyles = (theme: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  centerWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  headerArea: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: theme.text,
    letterSpacing: -1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: theme.textMuted,
    marginTop: 8,
    fontWeight: '500',
    textAlign: 'center',
  },
  formContainer: {
    marginTop: 48,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: theme.text,
    fontSize: 16,
    fontWeight: '500',
    height: '100%',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: theme.primary,
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 12,
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '900',
  },
  mockActions: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  mockButtonsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  mockBtn: {
    backgroundColor: theme.surfaceHighlight,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  mockBtnText: {
    color: theme.textMuted,
    fontSize: 14,
    fontWeight: '600'
  }
});
