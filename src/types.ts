export interface ItemDetails {
  name: string;
  hours: number;
  minutes: number;
  parboilingMinutes?: number;
  restingMinutes?: number;
}

export interface ScheduleItem extends ItemDetails {
  id: string;
  startedAt?: number;
}
