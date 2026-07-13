import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getVehicleStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { padding: 4, marginLeft: -4 },
  header: { color: theme.text, fontSize: 20, fontWeight: 'bold' },
  
  truckCard: { alignItems: 'center', backgroundColor: theme.surface, padding: 32, borderRadius: 16, borderWidth: 1, borderColor: theme.border, marginBottom: 32 },
  truckImagePlaceholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  truckModel: { color: theme.text, fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  plateBadge: { backgroundColor: theme.surfaceHighlight, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 6, marginBottom: 12 },
  plateText: { color: theme.text, fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 219, 153, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 6 },
  statusText: { fontSize: 13, fontWeight: 'bold' },

  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },

  specsContainer: { backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, padding: 16 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  specKey: { color: theme.textMuted, fontSize: 15, fontWeight: '500' },
  specValue: { color: theme.text, fontSize: 15, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 8 },
});
