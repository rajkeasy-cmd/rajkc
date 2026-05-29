/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WeatherHourlyDetail {
  time: string; // e.g., "08:00"
  temp: number;
  conditionText: string;
  rainProbability: number;
  windSpeed: number;
  weatherCode: number;
}

export interface WeatherDailyDetail {
  date: string;
  tempMax: number;
  tempMin: number;
  conditionText: string;
  rainProbabilityMax?: number;
  uvIndexMax: number;
  weatherCode: number;
}

export interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  rainProbability: number;
  conditionCode: number;
  conditionText: string;
  isRaining: boolean;
  isHighUV: boolean;
  locationName?: string;
  hourly?: WeatherHourlyDetail[];
  daily?: WeatherDailyDetail[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  formattedTime: string;
}

export interface CommuteAnalysis {
  clothingSuggestion: {
    outfit: string;   // Main outfit description
    layers: string[];  // Recommended layers / clothing parts
    accessories: string[]; // Umbrella, sunblock, sunglasses, etc.
  };
  commuteSummary: string; // Dynamic smart summary
  timeline: {
    eventTitle?: string;
    eventTime?: string;
    calculatedDepartureTime?: string;
    travelDurationMinutes?: number;
    recommendedTransitMode?: string;
    delayWarning?: boolean;
    weatherAlert?: string;
  }[];
}
