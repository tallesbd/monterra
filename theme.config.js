/** @type {const} */
const themeColors = {
  // Cores principais - Paleta de luxo sofisticada
  primary: { light: '#1E3A5F', dark: '#4A90D9' },      // Azul marinho premium
  background: { light: '#FAFAFA', dark: '#0D1117' },   // Off-white / Preto suave
  surface: { light: '#FFFFFF', dark: '#161B22' },      // Cards e superfícies
  foreground: { light: '#1A1A1A', dark: '#E6EDF3' },   // Texto principal
  muted: { light: '#6B7280', dark: '#8B949E' },        // Texto secundário
  border: { light: '#E5E7EB', dark: '#30363D' },       // Bordas
  
  // Estados
  success: { light: '#059669', dark: '#34D399' },      // Sucesso/Resolvido
  warning: { light: '#D97706', dark: '#FBBF24' },      // Alertas/Pendente
  error: { light: '#DC2626', dark: '#F87171' },        // Erros/Urgente
  
  // Cores especiais ManualLuxo
  gold: { light: '#B8860B', dark: '#DAA520' },         // Destaques premium
  navy: { light: '#1E3A5F', dark: '#2E5A8F' },         // Azul marinho secundário
  accent: { light: '#0EA5E9', dark: '#38BDF8' },       // Azul claro para links
};

module.exports = { themeColors };
