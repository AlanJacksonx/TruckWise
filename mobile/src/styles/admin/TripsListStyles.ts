import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';

export const getTripsListStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 24 },

  headerArea: { marginBottom: 32 },
  header: { color: theme.text, fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 4 },

  tripCard: { backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, marginBottom: 16 },
  tripHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  driverInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.border, marginRight: 12 },
  driverName: { color: theme.text, fontSize: 16, fontWeight: 'bold' },
  truckPlate: { color: theme.textMuted, fontSize: 13, marginTop: 2, fontWeight: '500' },

  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },

  divider: { height: 1, backgroundColor: theme.border, marginVertical: 16 },

  routeContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  routeItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  routeText: { color: theme.textMuted, fontSize: 14, fontWeight: '500', marginLeft: 8 },
  routeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: theme.border, marginHorizontal: 12 },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerItem: { flexDirection: 'row', alignItems: 'center' },
  footerText: { color: theme.textMuted, fontSize: 13, fontWeight: '600', marginLeft: 6 },
});
