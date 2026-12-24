import { Box, Paper, Typography } from "@mui/material";
import AddItem from "./AddItem";
import DisplayItem from "./DisplayItem";
import TimeInput from "./TimeInput";
import type { ItemDetails, ScheduleItem } from "../types";

interface PlanModeProps {
  readyTime: string;
  scheduledItems: ScheduleItem[];
  onReadyTimeChange: (readyTime: string) => void;
  onAddItem: (item: ItemDetails) => void;
  onEditItem: (id: string, item: ItemDetails) => void;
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
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography
          variant="overline"
          component="p"
          sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 2 }}
        >
          Fancy a
        </Typography>
        <Typography
          variant="h1"
          component="h1"
          sx={{
            mb: 1,
            fontSize: { xs: "2.75rem", sm: "4rem" },
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
          }}
        >
          Roast, Mate?
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          When should everything be ready?
        </Typography>
        <TimeInput
          label="Ready time"
          value={readyTime}
          onChange={onReadyTimeChange}
        />
      </Paper>

      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <AddItem addAction={onAddItem} />
      </Box>

      {scheduledItems.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            textAlign: "center",
            borderStyle: "dashed",
            color: "text.secondary",
          }}
        >
          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
            Your schedule is ready for its first item
          </Typography>
          <Typography variant="body2">
            Add a dish to see when it needs to go in.
          </Typography>
        </Paper>
      ) : (
        <Box>
          <Typography
            variant="overline"
            sx={{ display: "block", mb: 1, color: "text.secondary" }}
          >
            Your cooking schedule
          </Typography>
          {scheduledItems.map((item) => (
            <DisplayItem
              key={item.id}
              name={item.name}
              hours={item.hours}
              minutes={item.minutes}
              parboilingMinutes={item.parboilingMinutes}
              restingMinutes={item.restingMinutes}
              endTime={readyTime}
              editAction={(updatedItem) => onEditItem(item.id, updatedItem)}
              deleteAction={() => onDeleteItem(item.id)}
            />
          ))}
        </Box>
      )}
    </>
  );
};

export default PlanMode;
