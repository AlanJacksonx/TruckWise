import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getAlertsStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  headerArea: { marginBottom: 32 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 4 },
  
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  alertCard: { flexDirection: 'row', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border, marginBottom: 12 },
  iconContainer: { marginRight: 16, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  alertContent: { flex: 1, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 8 },
  alertTitle: { flex: 1, color: theme.text, fontSize: 16, fontWeight: 'bold' },
  timeText: { color: theme.textMuted, fontSize: 12, fontWeight: '500', flexShrink: 0 },
  alertText: { color: theme.textMuted, fontSize: 13, lineHeight: 20, fontWeight: '500' }
});
