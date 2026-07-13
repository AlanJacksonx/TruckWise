import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getAdminProfileStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold', marginBottom: 32 },
  
  profileHeader: { alignItems: 'center', marginBottom: 40 },
  avatarContainer: { width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(0, 219, 153, 0.1)', borderWidth: 1, borderColor: 'rgba(0, 219, 153, 0.3)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { color: theme.text, fontSize: 24, fontWeight: 'bold' },
  role: { color: theme.textMuted, fontSize: 14, marginTop: 4, fontWeight: '500' },
  
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  menuContainer: { backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, marginBottom: 32 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuIcon: { marginRight: 16 },
  menuText: { flex: 1, color: theme.text, fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: theme.border, marginLeft: 54 }, 
  
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, backgroundColor: 'transparent', borderRadius: 8, borderWidth: 1, borderColor: theme.status.danger },
  logoutText: { color: theme.status.danger, fontSize: 16, fontWeight: 'bold' }
});
