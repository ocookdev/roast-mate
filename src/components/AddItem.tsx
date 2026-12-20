import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
} from "@mui/material";

interface ScheduleItem {
  name: string;
  hours: number;
  minutes: number;
}

interface AddItemProps {
  addAction?: (item: ScheduleItem) => void;
  editAction?: (item: ScheduleItem) => void;
  initialItem?: ScheduleItem;
}

const AddItem: React.FC<AddItemProps> = ({
  addAction,
  editAction,
  initialItem,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState(initialItem?.name ?? "");
  const [hours, setHours] = useState(initialItem?.hours ?? 0);
  const [minutes, setMinutes] = useState(initialItem?.minutes ?? 0);
  const isEditing = Boolean(initialItem);

  const openModal = () => {
    setName(initialItem?.name ?? "");
    setHours(initialItem?.hours ?? 0);
    setMinutes(initialItem?.minutes ?? 0);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setName(initialItem?.name ?? "");
    setHours(initialItem?.hours ?? 0);
    setMinutes(initialItem?.minutes ?? 0);
  };

  const handleSubmit = () => {
    const item = {
      name: name.trim(),
      hours: Math.max(0, hours),
      minutes: Math.min(59, Math.max(0, minutes)),
    };

    if (isEditing) {
      editAction?.(item);
    } else {
      addAction?.(item);
    }
    closeModal();
  };

  return (
    <div>
      <Button
        variant={isEditing ? "outlined" : "contained"}
        size={isEditing ? "small" : "medium"}
        onClick={openModal}
        sx={{ width: { xs: "100%", sm: "auto" }, fontWeight: 600 }}
      >
        {isEditing ? "Edit" : "Add Item"}
      </Button>
      <Dialog open={isModalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? "Edit item" : "What's cooking?"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
            <TextField
              fullWidth
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              variant="outlined"
              required
            />
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                sx={{ flex: 1 }}
                label="Hours"
                type="number"
                value={hours}
                onChange={(e) => setHours(Math.max(0, Number(e.target.value) || 0))}
                inputProps={{ min: "0" }}
                variant="outlined"
              />
              <TextField
                sx={{ flex: 1 }}
                label="Minutes"
                type="number"
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))}
                inputProps={{ min: "0", max: "59" }}
                variant="outlined"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={!name.trim()}
          >
            {isEditing ? "Save" : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AddItem;
