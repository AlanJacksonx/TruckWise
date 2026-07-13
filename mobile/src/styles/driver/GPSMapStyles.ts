import { StyleSheet, Dimensions } from 'react-native';
import { ThemeColors } from '../../theme/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const getGPSMapStyles = (theme: ThemeColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  mapContainerFull: { width: '100%', height: '100%', position: 'absolute' },
  map: { width: '100%', height: '100%' },

  mapControls: { position: 'absolute', right: 16, gap: 12, alignItems: 'center', zIndex: 10 },
  controlBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.surface, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 5 },
  controlBtnActive: { backgroundColor: theme.primary },

  bottomSheet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: theme.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 24,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: -5 },
  },

  dragArea: { paddingTop: 12, paddingBottom: 16, backgroundColor: 'transparent' },
  dragHandle: { width: 48, height: 5, backgroundColor: theme.border, borderRadius: 3, alignSelf: 'center', marginBottom: 12 },

  collapsedHeaderRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  expandedHeaderRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 8 },

  expandedSubtitle: { color: theme.textMuted, fontSize: 17, fontWeight: '600' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32, gap: 12, marginTop: 16 },
  statBox: { flex: 1, backgroundColor: theme.surfaceHighlight, padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: theme.border },
  statValue: { color: theme.text, fontSize: 18, fontWeight: '900', marginTop: 8 },
  statLabel: { color: theme.textMuted, fontSize: 11, marginTop: 4, textAlign: 'center', fontWeight: '500' },

  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: 'bold', marginBottom: 16 },

  deliveryCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surfaceHighlight, padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  deliveryInfo: { marginLeft: 16, flex: 1 },
  deliveryTitle: { color: theme.text, fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  deliverySubtitle: { color: theme.textMuted, fontSize: 13, fontWeight: '500' },

  emptyContainer: { flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { color: theme.text, fontSize: 28, fontWeight: '900', marginTop: 24, marginBottom: 8, letterSpacing: -1 },
  loadingContainer: { flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', padding: 32 },
});
