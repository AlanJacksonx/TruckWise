import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getTripDetailMapStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  map: { flex: 1 },
  
  backBtn: { position: 'absolute', left: 20, zIndex: 10, backgroundColor: theme.surface, width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  
  panel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: theme.surface, padding: 24, paddingBottom: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: -5 } },
  
  dragHandle: { width: 48, height: 5, backgroundColor: theme.border, borderRadius: 3, alignSelf: 'center', marginBottom: 24 },
  
  panelHeader: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  title: { color: theme.text, fontSize: 18, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 20 },
  
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusLabel: { color: theme.text, fontSize: 15, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 14, fontWeight: 'bold' }
});
