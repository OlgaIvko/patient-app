export const COLORS = {
  // ===== Фон и карточки =====
  bg: '#F2F3F5',                       // светло-серый фон (Сбер)
  card: '#FFFFFF',                     // белые карточки (вместо полупрозрачных)
  cardBorder: '#E5E7EB',               // тонкая серая рамка

  // ===== Текст =====
  text: '#1A1A1A',                     // почти чёрный
  textSecondary: '#6B7280',            // серый
  textMuted: '#9CA3AF',                // светлее

  // ===== Акценты =====
  accent: '#21A038',                   // фирменный зелёный Сбера (был синий)
  accentPurple: '#21A038',             // чтобы старые кнопки тоже стали зелёными
  accentPurpleDark: '#1E8E32',         // тёмный зелёный

  // ===== Статусы =====
  danger: '#EF4444',                   // красный (SOS, ошибки)
  success: '#21A038',                  // зелёный
  gold: '#F59E0B',                     // оранжевый (вместо золотого)
  separator: '#E5E7EB',

  // ===== Градиенты =====
  darkGradient: ['#1A1A1A', '#374151'],       // тёмно-серый (был синий)
  purpleGradient: ['#21A038', '#1E8E32'],     // зелёный (был фиолетовый)
  tealGradient: ['#21A038', '#16A34A'],       // зелёный
  redGradient: ['#EF4444', '#DC2626'],        // красный для SOS (был неоново-зелёный)
  greenGradient: ['#21A038', '#1E8E32'],      // новый — для «Вызвать»
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  button: {
    shadowColor: '#21A038',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Алиас, чтобы в новых экранах можно было писать SBER.green и т.д.
export const SBER = COLORS;
export const SBER_SHADOWS = SHADOWS;

// ==================== ЦВЕТА РАЗДЕЛОВ (мягкие, как в Сбере) ====================
export const SECTION_COLORS = {
  doctors: '#5B8DEF',      // мягкий синий
  clinic: '#5BC0BE',       // мягкий бирюзовый
  vip: '#E8A33D',          // мягкий оранжевый
  tracker: '#9B7EDE',      // мягкий фиолетовый
  cabinet: '#9CA3AF',      // серый
  ambulance: '#E57373',     // мягкий красный
  narcolog: '#21A038',     // зелёный (только акцент)
  articles: '#9CA3AF',     // серый (нейтральный)
  rehab: '#21A038',
  banner: '#E8A33D',
};
