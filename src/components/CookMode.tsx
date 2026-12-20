import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  Divider,
  FormControlLabel,
  Typography,
} from "@mui/material";
import type { ScheduleItem } from "../types";

interface CookModeProps {
  readyTime: string;
  scheduledItems: ScheduleItem[];
  onStartedChange: (id: string, started: boolean) => void;
}

const getStartMinutes = (readyTime: string, item: ScheduleItem): number => {
  const [hours, minutes] = readyTime.split(":").map(Number);
  const readyMinutes = hours * 60 + minutes;
  const durationMinutes = item.hours * 60 + item.minutes;
  return (readyMinutes - durationMinutes + 24 * 60) % (24 * 60);
};

const formatMinutes = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;
};

const getStartDate = (
  readyTime: string,
  item: ScheduleItem,
  now: Date,
): Date => {
  const [hours, minutes] = readyTime.split(":").map(Number);
  const startDate = new Date(now);
  startDate.setHours(hours, minutes, 0, 0);
  startDate.setMinutes(startDate.getMinutes() - item.hours * 60 - item.minutes);
  return startDate;
};

const formatCountdown = (seconds: number): string => {
  const absoluteSeconds = Math.abs(seconds);
  const hours = Math.floor(absoluteSeconds / 3600);
  const minutes = Math.floor((absoluteSeconds % 3600) / 60);
  const remainingSeconds = absoluteSeconds % 60;
  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const CookMode: React.FC<CookModeProps> = ({
  readyTime,
  scheduledItems,
  onStartedChange,
}) => {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedItems = useMemo(
    () =>
      [...scheduledItems].sort(
        (a, b) => getStartMinutes(readyTime, a) - getStartMinutes(readyTime, b),
      ),
    [readyTime, scheduledItems],
  );

  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography
        component="time"
        variant="h2"
        sx={{ display: "block", mb: 1, fontVariantNumeric: "tabular-nums" }}
      >
        {currentTime.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })}
      </Typography>
      <Typography variant="h6" sx={{ mb: 4, color: "text.secondary" }}>
        Ready at {readyTime}
      </Typography>

      {sortedItems.length === 0 ? (
        <Typography color="text.secondary">
          No items scheduled. Switch to Plan mode to add some.
        </Typography>
      ) : (
        sortedItems.map((item) => {
          const startMinutes = getStartMinutes(readyTime, item);
          const startedAt = item.startedAt;
          const isStarted = startedAt !== undefined;
          const secondsUntilStart = Math.ceil(
            (getStartDate(readyTime, item, currentTime).getTime() -
              currentTime.getTime()) /
              1000,
          );
          const secondsCooking =
            startedAt === undefined
              ? 0
              : Math.max(
                  0,
                  Math.floor((currentTime.getTime() - startedAt) / 1000),
                );
          const duration =
            [
              item.hours > 0 ? `${item.hours}h` : "",
              item.minutes > 0 ? `${item.minutes}m` : "",
            ]
              .filter(Boolean)
              .join(" ") || "0m";

          return (
            <Box key={item.id}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  alignItems: "center",
                  gap: 3,
                  py: 2,
                  textAlign: "left",
                }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {item.name}
                  </Typography>
                  <Typography color="text.secondary">
                    Takes {duration}
                  </Typography>
                  <Typography
                    variant="body1"
                    color={
                      !isStarted && secondsUntilStart <= 0
                        ? "error"
                        : "text.primary"
                    }
                    sx={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {startedAt !== undefined
                      ? `Went in at ${new Date(startedAt).toLocaleTimeString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                            hour12: false,
                          },
                        )} 
                        · Cooking for ${formatCountdown(secondsCooking)}`
                      : secondsUntilStart > 0
                        ? `Start cooking in ${formatCountdown(secondsUntilStart)}`
                        : `Overdue by ${formatCountdown(secondsUntilStart)}`}
                  </Typography>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isStarted}
                        onChange={(event) =>
                          onStartedChange(item.id, event.target.checked)
                        }
                      />
                    }
                    label="Started cooking"
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {formatMinutes(startMinutes)}
                </Typography>
              </Box>
              <Divider />
            </Box>
          );
        })
      )}
    </Box>
  );
};

export default CookMode;
