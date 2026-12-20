import { Box, Typography } from "@mui/material";
import AddItem from "./AddItem";
import DisplayItem from "./DisplayItem";
import TimeInput from "./TimeInput";
import type { ScheduleItem } from "../types";

interface PlanModeProps {
  readyTime: string;
  scheduledItems: ScheduleItem[];
  onReadyTimeChange: (readyTime: string) => void;
  onAddItem: (item: { name: string; hours: number; minutes: number }) => void;
  onEditItem: (
    id: string,
    item: { name: string; hours: number; minutes: number },
  ) => void;
  onDeleteItem: (id: string) => void;
}

const PlanMode: React.FC<PlanModeProps> = ({
  readyTime,
  scheduledItems,
  onReadyTimeChange,
  onAddItem,
  onEditItem,
  onDeleteItem,
}) => {
  return (
    <>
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
        <TimeInput value={readyTime} onChange={onReadyTimeChange} />
      </Box>
      <AddItem addAction={onAddItem} />
      {scheduledItems.map((item) => (
        <DisplayItem
          key={item.id}
          name={item.name}
          hours={item.hours}
          minutes={item.minutes}
          endTime={readyTime}
          editAction={(updatedItem) => onEditItem(item.id, updatedItem)}
          deleteAction={() => onDeleteItem(item.id)}
        />
      ))}
    </>
  );
};

export default PlanMode;
