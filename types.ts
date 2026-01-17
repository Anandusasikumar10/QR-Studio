
export enum QRType {
  URL = 'url',
  TEXT = 'text',
  EMAIL = 'email',
  WIFI = 'wifi',
  VCARD = 'vcard',
  SMS = 'sms'
}

export interface QRConfig {
  value: string;
  fgColor: string;
  bgColor: string;
  level: 'L' | 'M' | 'Q' | 'H';
  size: number;
  margin: number;
  type: QRType;
  logoUrl?: string;
  logoSize?: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  config: QRConfig;
  label: string;
}

export interface WiFiConfig {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
}

export interface VCardConfig {
  firstName: string;
  lastName: string;
  organization: string;
  phone: string;
  email: string;
  url: string;
}
