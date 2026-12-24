import type { ItemDetails } from "./types";

const MINUTES_PER_DAY = 24 * 60;

export interface ItemStageTimes {
  parboilingStartMinutes: number;
  cookingStartMinutes: number;
  restingStartMinutes: number;
  firstStartMinutes: number;
}

const normalizeMinutes = (minutes: number): number =>
  ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

export const getItemStageTimes = (
  readyTime: string,
  item: ItemDetails,
): ItemStageTimes => {
  const [readyHours, readyMinutes] = readyTime.split(":").map(Number);
  const readyTimeMinutes = readyHours * 60 + readyMinutes;
  const cookingDuration = item.hours * 60 + item.minutes;
  const parboilingDuration = item.parboilingMinutes ?? 0;
  const restingDuration = item.restingMinutes ?? 0;
  const restingStartMinutes = readyTimeMinutes - restingDuration;
  const cookingStartMinutes = restingStartMinutes - cookingDuration;
  const parboilingStartMinutes = cookingStartMinutes - parboilingDuration;

  return {
    parboilingStartMinutes: normalizeMinutes(parboilingStartMinutes),
    cookingStartMinutes: normalizeMinutes(cookingStartMinutes),
    restingStartMinutes: normalizeMinutes(restingStartMinutes),
    firstStartMinutes: normalizeMinutes(
      parboilingDuration > 0 ? parboilingStartMinutes : cookingStartMinutes,
    ),
  };
};

export const getItemStageDates = (
  readyTime: string,
  item: ItemDetails,
  referenceDate: Date,
) => {
  const [readyHours, readyMinutes] = readyTime.split(":").map(Number);
  const readyDate = new Date(referenceDate);
  readyDate.setHours(readyHours, readyMinutes, 0, 0);

  const restingStart = new Date(readyDate);
  restingStart.setMinutes(
    restingStart.getMinutes() - (item.restingMinutes ?? 0),
  );

  const cookingStart = new Date(restingStart);
  cookingStart.setMinutes(
    cookingStart.getMinutes() - item.hours * 60 - item.minutes,
  );

  const parboilingStart = new Date(cookingStart);
  parboilingStart.setMinutes(
    parboilingStart.getMinutes() - (item.parboilingMinutes ?? 0),
  );

  return {
    parboilingStart,
    cookingStart,
    restingStart,
    firstStart:
      (item.parboilingMinutes ?? 0) > 0 ? parboilingStart : cookingStart,
  };
};

export const formatClockMinutes = (minutes: number): string => {
  const normalizedMinutes = normalizeMinutes(minutes);
  const hours = Math.floor(normalizedMinutes / 60);
  const remainingMinutes = normalizedMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;
};

export const formatDuration = (minutes: number): string => {
  const roundedMinutes = Math.round(minutes);
  const hours = Math.floor(roundedMinutes / 60);
  const remainingMinutes = roundedMinutes % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (remainingMinutes > 0) parts.push(`${remainingMinutes}m`);
  return parts.join(" ") || "0m";
};
