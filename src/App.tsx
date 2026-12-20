import { useState } from "react";
import "./App.css";
import {
  Box,
  Container,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import CookMode from "./components/CookMode";
import PlanMode from "./components/PlanMode";
import type { ScheduleItem } from "./types";

type AppMode = "plan" | "cook";

function App() {
  const [readyTime, setReadyTime] = useState("19:00");
  const [scheduledItems, setScheduledItems] = useState<ScheduleItem[]>([]);
  const [mode, setMode] = useState<AppMode>("plan");

  const handleAddItem = (item: {
    name: string;
    hours: number;
    minutes: number;
  }) => {
    setScheduledItems((prevItems) => [
      ...prevItems,
      { ...item, id: crypto.randomUUID() },
    ]);
  };

  const handleEditItem = (
    id: string,
    item: { name: string; hours: number; minutes: number },
  ) => {
    setScheduledItems((prevItems) =>
      prevItems.map((existingItem) =>
        existingItem.id === id ? { ...existingItem, ...item } : existingItem,
      ),
    );
  };

  const handleDeleteItem = (id: string) => {
    setScheduledItems((prevItems) =>
      prevItems.filter((existingItem) => existingItem.id !== id),
    );
  };

  const handleStartedChange = (id: string, started: boolean) => {
    setScheduledItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, startedAt: started ? Date.now() : undefined }
          : item,
      ),
    );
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

      {mode === "plan" ? (
        <PlanMode
          readyTime={readyTime}
          scheduledItems={scheduledItems}
          onReadyTimeChange={setReadyTime}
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
