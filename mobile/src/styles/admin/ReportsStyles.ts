import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getReportsStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { padding: 4, marginLeft: -4 },
  header: { color: theme.text, fontSize: 20, fontWeight: 'bold' },
  
  chartContainer: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border, marginBottom: 32 },
  chartTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },

  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  statsGrid: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, backgroundColor: theme.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  trendText: { fontSize: 13, fontWeight: 'bold' },
  statValue: { color: theme.text, fontSize: 24, fontWeight: '900', marginBottom: 4 },
  statLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '500' },
});
