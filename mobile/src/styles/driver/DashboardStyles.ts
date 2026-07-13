import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getDashboardStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  headerArea: { marginBottom: 24 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 2 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 12, marginTop: 16 },

  card: { backgroundColor: theme.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 179, 126, 0.1)', justifyContent: 'center', alignItems: 'center' },
  cardTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold' },
  cardSubtitle: { color: theme.textMuted, fontSize: 13, marginTop: 2 },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 16 },
  routeInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  routeText: { color: theme.text, fontSize: 14, fontWeight: '500' },

  button: { flexDirection: 'row', backgroundColor: theme.primary, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  endButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.status.danger },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
  buttonTextEnd: { color: theme.status.danger, fontSize: 16, fontWeight: 'bold' },

  iotCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  iotTextContainer: { marginLeft: 12, flex: 1 },
  iotTitle: { color: theme.text, fontSize: 14, fontWeight: 'bold' },
  iotSubtitle: { color: theme.textMuted, fontSize: 12, marginTop: 2 },
  iotButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surfaceHighlight, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, gap: 6 },
  iotButtonText: { color: theme.text, fontSize: 13, fontWeight: 'bold' },

  historyCard: { backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 16 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  historyDest: { color: theme.text, fontSize: 14, fontWeight: '600' },
  historyDate: { color: theme.textMuted, fontSize: 12, marginTop: 4 },
  historyStatusOk: { color: theme.status.success, fontSize: 12, fontWeight: 'bold' },
  historyStatusWarn: { color: theme.status.warning, fontSize: 12, fontWeight: 'bold' },
});
