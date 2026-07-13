import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getAdminDashboardStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  
  headerArea: { marginBottom: 32 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 4 },
  
  grid: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  metricCard: { flex: 1, backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border },
  iconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 219, 153, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  metricValue: { color: theme.text, fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  metricLabel: { color: theme.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  alertPanel: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  alertIcon: { marginRight: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(247, 90, 104, 0.1)', justifyContent: 'center', alignItems: 'center' },
  alertContent: { flex: 1, marginRight: 12 },
  alertTitle: { color: theme.status.danger, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  alertText: { color: theme.textMuted, fontSize: 13, lineHeight: 20, fontWeight: '500' },

  perfContainer: { backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, padding: 16 },
  perfRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  perfLabel: { flex: 1, color: theme.text, fontSize: 15, fontWeight: '500', marginLeft: 12 },
  perfValue: { color: theme.text, fontSize: 16, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 8, marginLeft: 32 },
});
