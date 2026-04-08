import { format as formatDate, parseISO } from 'date-fns';
import { hu } from 'date-fns/locale';

export const formatCurrency = (amount: number, currency: 'HUF' | 'EUR' | 'USD' = 'HUF'): string => {
  const formatter = new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return formatter.format(amount);
};

export const formatNumber = (value: number, decimals: number = 0): string => {
  return new Intl.NumberFormat('hu-HU', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

export const formatCO2 = (value: number): string => {
  return `${formatNumber(value, 2)} tCO2e`;
};

export const formatDate_ = (date: Date | string, formatStr: string = 'yyyy. MMMM d.'): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDate(dateObj, formatStr, { locale: hu });
};

export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDate(dateObj, 'yyyy. MMMM d. HH:mm', { locale: hu });
};

export const formatDateShort = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDate(dateObj, 'yyyy.MM.dd', { locale: hu });
};

export const formatMonthYear = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDate(dateObj, 'yyyy. MMMM', { locale: hu });
};

export const formatProjectCode = (code: string): string => {
  return code.toUpperCase();
};

export const formatHcuSerialNumber = (serial: string): string => {
  const pattern = /^(HU-HCU-)(.{4})-(.{8})$/i;
  const match = serial.match(pattern);

  if (match) {
    return `${match[1]}${match[2]}-${match[3]}`.toUpperCase();
  }

  return serial.toUpperCase();
};

export const formatTaxNumber = (taxNumber: string): string => {
  const cleaned = taxNumber.replace(/[^\d]/g, '');

  if (cleaned.length === 10) {
    return `${cleaned.substring(0, 8)}-${cleaned.substring(8)}`;
  }

  return taxNumber;
};

export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/[^\d+]/g, '');

  if (cleaned.startsWith('+36') && cleaned.length === 12) {
    return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 5)} ${cleaned.substring(5, 8)} ${cleaned.substring(8)}`;
  }

  if (cleaned.startsWith('06') && cleaned.length === 11) {
    return `${cleaned.substring(0, 2)} ${cleaned.substring(2, 4)} ${cleaned.substring(4, 7)} ${cleaned.substring(7)}`;
  }

  return phone;
};

export const abbreviateNumber = (value: number): string => {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}k`;
  }

  return value.toString();
};

export const percentChange = (oldValue: number, newValue: number): { value: number; isPositive: boolean } => {
  if (oldValue === 0) {
    return { value: newValue > 0 ? 100 : 0, isPositive: newValue > 0 };
  }

  const change = ((newValue - oldValue) / Math.abs(oldValue)) * 100;
  return {
    value: Math.abs(change),
    isPositive: change > 0,
  };
};

export const fileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .replace(/^-+|-+$/g, '');
};
