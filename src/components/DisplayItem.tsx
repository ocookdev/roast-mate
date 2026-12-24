import React from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import AddItem from "./AddItem";
import {
  formatClockMinutes,
  formatDuration,
  getItemStageTimes,
} from "../schedule";
import type { ItemDetails } from "../types";

interface DisplayItemProps {
  name: ItemDetails["name"];
  hours: ItemDetails["hours"];
  minutes: ItemDetails["minutes"];
  parboilingMinutes?: ItemDetails["parboilingMinutes"];
  restingMinutes?: ItemDetails["restingMinutes"];
  endTime: string;
  editAction: (item: ItemDetails) => void;
  deleteAction: () => void;
}

const DisplayItem: React.FC<DisplayItemProps> = ({
  name,
  hours,
  minutes,
  parboilingMinutes,
  restingMinutes,
  endTime,
  editAction,
  deleteAction,
}) => {
  const itemDetails = { name, hours, minutes, parboilingMinutes, restingMinutes };
  const stageTimes = getItemStageTimes(endTime, itemDetails);
  const stageSchedule = [
    ...(parboilingMinutes
      ? [`Parboil ${formatClockMinutes(stageTimes.parboilingStartMinutes)}`]
      : []),
    `Cook ${formatClockMinutes(stageTimes.cookingStartMinutes)}`,
    ...(restingMinutes
      ? [`Rest ${formatClockMinutes(stageTimes.restingStartMinutes)}`]
      : []),
  ].join(" -> ");

  return (
    <Paper
      variant="outlined"
      sx={{ mb: 1.5, p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ flex: "1 1 160px", minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, overflowWrap: "anywhere" }}
          >
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cook {formatDuration(hours * 60 + minutes)}
            {parboilingMinutes
              ? ` | Parboil ${formatDuration(parboilingMinutes)}`
              : ""}
            {restingMinutes ? ` | Rest ${formatDuration(restingMinutes)}` : ""}
          </Typography>
          {(parboilingMinutes || restingMinutes) && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5 }}
            >
              {stageSchedule}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            flex: { xs: "1 1 100%", sm: "0 0 auto" },
            textAlign: { xs: "left", sm: "right" },
          }}
        >
          <Typography
            variant="overline"
            sx={{ display: "block", color: "text.secondary", lineHeight: 1.3 }}
          >
            {parboilingMinutes ? "Parboil starts" : "Cooking starts"}
          </Typography>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
            {formatClockMinutes(stageTimes.firstStartMinutes)}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            width: { xs: "100%", sm: "auto" },
            "& > *": { flex: { xs: 1, sm: "initial" } },
          }}
        >
          <AddItem initialItem={itemDetails} editAction={editAction} />
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={deleteAction}
          >
            Delete
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default DisplayItem;
