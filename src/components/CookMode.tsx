import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Paper,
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
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, mb: 3 }}>
        <Typography
          variant="overline"
          sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 1.5 }}
        >
          Current time
        </Typography>
        <Typography
          component="time"
          variant="h2"
          sx={{
            display: "block",
            mb: 1,
            color: "primary.main",
            fontSize: { xs: "3rem", sm: "4rem" },
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1.1,
          }}
        >
          {currentTime.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          })}
        </Typography>
        <Typography color="text.secondary">
          Ready to serve at{" "}
          <Box component="span" sx={{ color: "text.primary", fontWeight: 700 }}>
            {readyTime}
          </Box>
        </Typography>
      </Paper>

      {sortedItems.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{ p: 3, color: "text.secondary", borderStyle: "dashed" }}
        >
          No items scheduled yet. Switch to Plan mode to add some.
        </Paper>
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
            <Paper
              key={item.id}
              variant="outlined"
              sx={{ p: { xs: 2, sm: 2.5 }, mb: 1.5, textAlign: "left" }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr) auto",
                  alignItems: "center",
                  gap: { xs: 1.5, sm: 3 },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontSize: { xs: "1.25rem", sm: "1.5rem" },
                      fontWeight: 700,
                      overflowWrap: "anywhere",
                    }}
                  >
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
                    sx={{
                      mt: 1,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      overflowWrap: "anywhere",
                    }}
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
                        : secondsUntilStart === 0
                          ? "Put in now"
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
                    label="I put this in"
                    sx={{ mt: 0.5, ml: -1 }}
                  />
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography
                    variant="overline"
                    sx={{
                      display: "block",
                      color: "text.secondary",
                      lineHeight: 1.3,
                    }}
                  >
                    Start
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{
                      color: "primary.main",
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatMinutes(startMinutes)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          );
        })
      )}
    </Box>
  );
};

export default CookMode;
