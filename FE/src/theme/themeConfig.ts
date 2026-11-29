import { ThemeConfig } from 'antd';

export const anNhienTheme: ThemeConfig = {
  token: {
    colorPrimary: '#059669', // Emerald-600
    colorSuccess: '#10b981', // Emerald-500
    colorWarning: '#f59e0b', // Amber-500
    colorError: '#ef4444',   // Red-500
    colorInfo: '#0284c7',    // Sky-600
    colorBgBase: '#ffffff',
    colorBgLayout: '#f8fafc', // Slate-50 / Slate-100
    colorTextBase: '#1e293b', // Slate-800
    borderRadius: 8,
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  components: {
    Layout: {
      siderBg: '#064e3b', // Deep emerald-900
      headerBg: '#ffffff',
      headerHeight: 60,
    },
    Menu: {
      darkItemBg: '#064e3b',
      darkItemSelectedBg: '#047857', // Emerald-700
      darkItemHoverBg: '#065f46',    // Emerald-800
      darkItemColor: '#d1fae5',      // Emerald-100
      darkItemSelectedColor: '#ffffff',
      itemBorderRadius: 8,
      itemMarginInline: 8,
    },
    Button: {
      borderRadius: 8,
      controlHeight: 38,
      fontWeight: 600,
    },
    Card: {
      borderRadiusLG: 12,
    },
    Table: {
      borderRadius: 8,
      headerBg: '#f1f5f9',
    },
    Tabs: {
      itemColor: '#64748b',
      itemSelectedColor: '#047857',
      inkBarColor: '#059669',
      titleFontSize: 13,
    },
  },
};
