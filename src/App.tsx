import { useState } from "react";
import "./App.css";
import {
  Alert,
  Box,
  Container,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import CookMode from "./components/CookMode";
import PlanMode from "./components/PlanMode";
import type { ScheduleItem } from "./types";

type AppMode = "plan" | "cook";

const STORAGE_KEY = "roast-mate:schedule";

interface StoredSchedule {
  readyTime: string;
  scheduledItems: ScheduleItem[];
  error?: string;
}

const isScheduleItem = (value: unknown): value is ScheduleItem => {
  if (typeof value !== "object" || value === null) return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.hours === "number" &&
    Number.isFinite(item.hours) &&
    item.hours >= 0 &&
    typeof item.minutes === "number" &&
    Number.isFinite(item.minutes) &&
    item.minutes >= 0 &&
    (item.startedAt === undefined ||
      (typeof item.startedAt === "number" &&
        Number.isFinite(item.startedAt)))
  );
};

const loadSchedule = (): StoredSchedule => {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return { readyTime: "19:00", scheduledItems: [] };

    const parsed: unknown = JSON.parse(storedValue);
    if (typeof parsed !== "object" || parsed === null) {
      throw new Error("Saved schedule has an invalid format.");
    }

    const schedule = parsed as Record<string, unknown>;
    if (
      typeof schedule.readyTime !== "string" ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(schedule.readyTime) ||
      !Array.isArray(schedule.scheduledItems) ||
      !schedule.scheduledItems.every(isScheduleItem)
    ) {
      throw new Error("Saved schedule has invalid data.");
    }

    return {
      readyTime: schedule.readyTime,
      scheduledItems: schedule.scheduledItems,
    };
  } catch (error) {
    console.error("Unable to load the saved schedule.", error);
    return {
      readyTime: "19:00",
      scheduledItems: [],
      error: "The saved schedule could not be loaded. A fresh schedule is shown.",
    };
  }
};

const saveSchedule = (
  readyTime: string,
  scheduledItems: ScheduleItem[],
): string | undefined => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ readyTime, scheduledItems }),
    );
    return undefined;
  } catch (error) {
    console.error("Unable to save the schedule.", error);
    return "Changes could not be saved to this browser.";
  }
};

function App() {
  const [initialSchedule] = useState(loadSchedule);
  const [readyTime, setReadyTime] = useState(initialSchedule.readyTime);
  const [scheduledItems, setScheduledItems] = useState(
    initialSchedule.scheduledItems,
  );
  const [mode, setMode] = useState<AppMode>("plan");
  const [storageError, setStorageError] = useState(initialSchedule.error);

  const handleReadyTimeChange = (newReadyTime: string) => {
    setReadyTime(newReadyTime);
    setStorageError(saveSchedule(newReadyTime, scheduledItems));
  };

  const handleAddItem = (item: {
    name: string;
    hours: number;
    minutes: number;
  }) => {
    const updatedItems = [
      ...scheduledItems,
      { ...item, id: crypto.randomUUID() },
    ];
    setScheduledItems(updatedItems);
    setStorageError(saveSchedule(readyTime, updatedItems));
  };

  const handleEditItem = (
    id: string,
    item: { name: string; hours: number; minutes: number },
  ) => {
    const updatedItems = scheduledItems.map((existingItem) =>
      existingItem.id === id ? { ...existingItem, ...item } : existingItem,
    );
    setScheduledItems(updatedItems);
    setStorageError(saveSchedule(readyTime, updatedItems));
  };

  const handleDeleteItem = (id: string) => {
    const updatedItems = scheduledItems.filter(
      (existingItem) => existingItem.id !== id,
    );
    setScheduledItems(updatedItems);
    setStorageError(saveSchedule(readyTime, updatedItems));
  };

  const handleStartedChange = (id: string, started: boolean) => {
    const updatedItems = scheduledItems.map((item) =>
      item.id === id
        ? { ...item, startedAt: started ? Date.now() : undefined }
        : item,
    );
    setScheduledItems(updatedItems);
    setStorageError(saveSchedule(readyTime, updatedItems));
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
        <ToggleButtonGroup
          value={mode}
          exclusive
          onChange={(_, nextMode: AppMode | null) => {
            if (nextMode) setMode(nextMode);
          }}
          aria-label="app mode"
        >
          <ToggleButton value="plan" aria-label="plan mode">
            Plan
          </ToggleButton>
          <ToggleButton value="cook" aria-label="cook mode">
            Cook
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {storageError && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {storageError}
        </Alert>
      )}

      {mode === "plan" ? (
        <PlanMode
          readyTime={readyTime}
          scheduledItems={scheduledItems}
          onReadyTimeChange={handleReadyTimeChange}
          onAddItem={handleAddItem}
          onEditItem={handleEditItem}
          onDeleteItem={handleDeleteItem}
        />
      ) : (
        <CookMode
          readyTime={readyTime}
          scheduledItems={scheduledItems}
          onStartedChange={handleStartedChange}
        />
      )}
    </Container>
  );
}

export default App;
