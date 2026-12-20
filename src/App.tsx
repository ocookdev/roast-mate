import { useState } from "react";
import "./App.css";
import TimeInput from "./components/TimeInput";
import AddItem from "./components/AddItem";
import { Box, Container, Typography } from "@mui/material";
import DisplayItem from "./components/DisplayItem";

interface ScheduleItem {
  id: string;
  name: string;
  hours: number;
  minutes: number;
}

function App() {
  const [readyTime, setReadyTime] = useState("19:00");
  const [scheduledItems, setScheduledItems] = useState<ScheduleItem[]>([]);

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

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography
        variant="h6"
        component="h2"
        sx={{ mb: 1, color: "text.secondary" }}
      >
        Fancy a
      </Typography>
      <Typography variant="h1" component="h1" sx={{ mb: 4 }}>
        Roast, Mate?
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: 2,
          width: "100%",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Typography variant="body1">
          When do you want the roast to be ready?:
        </Typography>
        <TimeInput
          value={readyTime}
          onChange={(newValue) => {
            setReadyTime(newValue);
            console.log("Selected time:", newValue);
          }}
        />
      </Box>
      <AddItem addAction={handleAddItem} />
      {scheduledItems.map((item) => (
        <DisplayItem
          key={item.id}
          name={item.name}
          hours={item.hours}
          minutes={item.minutes}
          endTime={readyTime}
          editAction={(updatedItem) => handleEditItem(item.id, updatedItem)}
          deleteAction={() => handleDeleteItem(item.id)}
        />
      ))}
    </Container>
  );
}

export default App;
