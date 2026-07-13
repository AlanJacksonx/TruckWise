import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getEmployeesListStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  
  headerArea: { marginBottom: 32 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 4 },
  
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border, marginBottom: 12 },
  avatarPlaceholder: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  
  driverInfo: { flex: 1 },
  driverName: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { color: theme.text, fontSize: 13, fontWeight: 'bold', marginLeft: 4 },
  tripsText: { color: theme.textMuted, fontSize: 13, fontWeight: '500', marginLeft: 4 },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
});
