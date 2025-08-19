"use client";
import { Button, Menu, MenuItem } from "@mui/material";
import { useState } from "react";

const CODES = [400, 401, 403, 404, 422, 429, 500];

export default function TriggerErrorButton({
  onAfter,
}: {
  onAfter?: () => void;
}) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const fire = async (code: number) => {
    const token = localStorage.getItem("token") || "";
    await fetch(`http://localhost:3000/api/admin/throw/${code}`, {
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    setAnchorEl(null);
    setTimeout(() => onAfter?.(), 600);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        Trigger test error
      </Button>
      <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
        {CODES.map((c) => (
          <MenuItem key={c} onClick={() => fire(c)}>
            {c}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
