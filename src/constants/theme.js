export const COLORS = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textOnPrimary: '#FFFFFF',

  primary: '#1D4ED8',
  primaryPressed: '#1E40AF',
  primarySoft: '#EFF6FF',
  primaryBorder: '#BFDBFE',

  starFilled: '#F59E0B',
  starSoft: '#FFFBEB',
  starBorder: '#FDE68A',
  starEmpty: '#CBD5E1',

  success: '#059669',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',

  error: '#DC2626',
  errorPressed: '#B91C1C',
  errorSoft: '#FEF2F2',
  errorBorder: '#FECACA',

  privacy: '#0F766E',
  privacySoft: '#F0FDFA',
  privacyBorder: '#99F6E4',

  overlay: 'rgba(15, 23, 42, 0.5)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const TYPOGRAPHY = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: COLORS.textSecondary,
  },
  bodyStrong: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
};

export const LAYOUT = {
  maxContentWidth: 560,
  minTouchTarget: 48,
};
