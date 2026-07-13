import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getPreferencesStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },

  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  backBtn: { padding: 4, marginLeft: -4 },
  header: { color: theme.text, fontSize: 20, fontWeight: 'bold' },

  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16, marginTop: 12 },

  menuContainer: { backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  iconWrapper: { marginRight: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center' },
  textWrapper: { flex: 1, marginRight: 12 },
  menuText: { color: theme.text, fontSize: 16, fontWeight: '600' },
  menuSubText: { color: theme.textMuted, fontSize: 12, marginTop: 2, fontWeight: '500' },
  divider: { height: 1, backgroundColor: theme.border, marginLeft: 72 },
});
