import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // ==========================================
  // 1. ESTILOS DE BASE E CONTAINERS
  // ==========================================
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContainer: {
    padding: 16,
    paddingTop: 24,
    gap: 16, 
  },
  containerCentralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 20,
  },

  // ==========================================
  // 2. LOGIN / ENTRAR / Dashboard
  // ==========================================
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
  },
  subtitulo: {
    fontSize: 14,
    lineHeight: 20,
    color: '#94a3b8',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#f8fafc',
  },
  inputErro:{
    borderWidth: 1,
    borderColor: '#981e1e',
    borderRadius: 10,
    backgroundColor: '#441515',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#f8fafc',
  },
  botaoPrimario: {
    marginTop: 8,
    backgroundColor: '#0f766e', 
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  botaoPrimarioTexto: {
    color: '#ffffff',
    fontWeight: '700',
  },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  botaoSecundarioTexto: {
    color: '#cbd5e1',
    fontWeight: '700',
  },

  // ==========================================
  // 3. INICIOSCREEN
  // ==========================================
  cabecalho: {
    marginBottom: 8,
  },
  saudacao: {
    fontSize: 14,
    color: '#94a3b8',
  },
  nomeUsuario: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
  },
  cardStatus: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  badgeStatus: {
    backgroundColor: 'rgba(15, 118, 110, 0.15)',
    borderWidth: 1,
    borderColor: '#0f766e',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  badgeTexto: {
    color: '#2dd4bf',
    fontSize: 12,
    fontWeight: '700',
  },
  statusInfo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  statusSubinfo: {
    fontSize: 13,
    color: '#94a3b8',
  },
  secaoTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 8,
  },
  gridAtalhos: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoAtalho: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 100,
  },
  atalhoTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    textAlign: 'center',
  },

  // ==========================================
  // 4. MAPASCREEN
  // ==========================================
  mapa: {
    width: '100%',
    height: '100%',
  },
  textoCarregando: {
    marginTop: 12,
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '500',
  },
  textoErro: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },

  // ==========================================
  // 5. ALERTAS-SCREEN
  // ==========================================
  lista: {
    padding: 16,
    gap: 12,
  },
  cardAlerta: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  topoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tituloAlerta: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    flex: 1,
    marginRight: 8,
  },
  horario: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  descricao: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
  },
  containerVazio: {
    alignItems: 'center',
    marginTop: 60,
    gap: 12,
  },
  textoVazio: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
  },

  // ==========================================
  // 6. APPDRAWER
  // ==========================================
  header: {
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderColor: '#334155',
    elevation: 0,
    shadowOpacity: 0,
  },
  drawer: {
    backgroundColor: '#1e293b',
    width: 260,
    borderRightWidth: 1,
    borderColor: '#334155',
  },
});