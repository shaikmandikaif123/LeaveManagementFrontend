export interface Holiday {
  id: string;
  name: string;
  date: Date;
  type: HolidayType;
  description: string;
  isWeekend: boolean;
}

export enum HolidayType {
  NATIONAL = 'NATIONAL',
  OPTIONAL = 'OPTIONAL',
  RESTRICTED = 'RESTRICTED'
}
