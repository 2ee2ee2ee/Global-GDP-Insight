export interface GDPData {
  year: number;
  value: number; // in billions USD
}

export interface ProvinceData {
  name: string;
  gdp: number; // in billions
  percentage: number; // of national total
}

export interface Country {
  id: string; // ISO Code
  numericId?: string; // TopoJSON ID
  name: string;
  capital: string;
  gdpCurrent: number; // 2023 Value
  history: GDPData[];
  provinces: ProvinceData[];
  description: string;
}

export enum MessageType {
  USER = 'user',
  BOT = 'bot',
  ERROR = 'error'
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  timestamp: number;
  // For multi-modal content
  image?: string; 
}

export type YearOption = 2023 | 2022 | 2021 | 2020 | 2019 | 2018 | 2010 | 2000;

// Gemini Types
export interface GenerationConfig {
    aspectRatio?: string;
    imageSize?: string;
    resolution?: string;
}