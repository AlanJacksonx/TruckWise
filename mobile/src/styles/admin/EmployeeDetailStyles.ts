import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getEmployeeDetailStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { color: theme.text, fontSize: 18, fontWeight: 'bold' },
  
  profileHeader: { alignItems: 'center', marginBottom: 40 },
  avatarContainer: { width: 96, height: 96, borderRadius: 48, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { color: theme.text, fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  role: { color: theme.textMuted, fontSize: 15, fontWeight: '500', marginBottom: 12 },
  
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 14, fontWeight: 'bold' },

  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },

  card: { backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border },
  historyRow: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  historyTitle: { color: theme.text, fontSize: 15, fontWeight: '600' },
  historySubtitle: { color: theme.textMuted, fontSize: 13, marginTop: 2, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 16 },
  
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scoreLabel: { color: theme.text, fontSize: 16, fontWeight: 'bold' },
  scoreBadge: { backgroundColor: 'rgba(0, 219, 153, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  scoreValue: { color: theme.status.success, fontSize: 15, fontWeight: 'bold' }
});
