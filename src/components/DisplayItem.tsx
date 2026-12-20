import React from "react";
import { Box, Typography, Button, Paper } from "@mui/material";
import AddItem from "./AddItem";

interface DisplayItemProps {
  name: string;
  hours: number;
  minutes: number;
  endTime: string;
  editAction: (item: {
    name: string;
    hours: number;
    minutes: number;
  }) => void;
  deleteAction: () => void;
}

const DisplayItem: React.FC<DisplayItemProps> = ({
  name,
  hours,
  minutes,
  endTime,
  editAction,
  deleteAction,
}) => {
  const getStartTime = () => {
    const date = new Date(`1970-01-01T${endTime}:00`);
    date.setHours(date.getHours() - hours);
    date.setMinutes(date.getMinutes() - minutes);
    return date.toTimeString().slice(0, 5);
  };
  const formatTime = () => {
    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    return parts.length > 0 ? parts.join(" ") : "0m";
  };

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
            Takes {formatTime()}
          </Typography>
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
            Start cooking
          </Typography>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
            {getStartTime()}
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
          <AddItem
            initialItem={{ name, hours, minutes }}
            editAction={editAction}
          />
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
