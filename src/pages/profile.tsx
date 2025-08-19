import { useEffect, useRef, useState } from "react";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Stack,
  Avatar,
  Divider,
} from "@mui/material";
import { useRouter } from "next/router";

export default function Profile() {
  const [profile, setProfile] = useState<any>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  // Load profile
  useEffect(() => {
    const token = localStorage.getItem("token") || "";
    fetch("http://localhost:3000/api/user/profile", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(
            body?.error || body?.message || "Failed to load profile"
          );
        // Support both {data:{user}} or plain object
        const user = body?.data?.user ?? body?.user ?? body;
        setProfile(user || {});
      })
      .catch((e) => setError(e.message || "Failed to load profile"));
  }, []);

  const handleUpdate = async () => {
    setError("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token") || "";
      // Only send fields your backend accepts: name, username, avatarUrl, preferences
      const patch = {
        name: profile.name ?? "",
        username: profile.username ?? "",
        avatarUrl: profile.avatarUrl ?? "",
        preferences: profile.preferences ?? {},
      };
      const res = await fetch("http://localhost:3000/api/user/profile", {
        method: "PATCH", // your backend uses PATCH
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(body?.error || body?.message || "Update failed");
      const updated = body?.data?.user ?? body?.user ?? body;
      setProfile(updated || patch);
      router.push("/dashboard"); // Redirect to profile page after update
    } catch (e: any) {
      setError(e.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  // Open hidden file picker
  const openFile = () => fileRef.current?.click();

  // Convert picked image to a data URL preview (simple, no backend upload)
  const onPickFile: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((p: any) => ({ ...p, avatarUrl: String(reader.result) }));
    };
    reader.readAsDataURL(f);
  };

  const skip = () => {
    // go wherever you want after verification
    router.push("/logs"); // or '/dashboard'
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <Typography variant="h5" align="center">
          Profile
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 3 }}>
          <Avatar
            src={profile.avatarUrl || undefined}
            alt={profile.name || profile.username || "Avatar"}
            sx={{ width: 96, height: 96 }}
          />
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={openFile}>
              Upload
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={onPickFile}
            />
            <Button
              variant="text"
              onClick={() => setProfile((p: any) => ({ ...p, avatarUrl: "" }))}
            >
              Remove
            </Button>
          </Stack>
        </Stack>

        <TextField
          label="Avatar URL"
          fullWidth
          margin="normal"
          value={profile.avatarUrl || ""}
          onChange={(e) =>
            setProfile({ ...profile, avatarUrl: e.target.value })
          }
          helperText="Paste an image URL or use Upload"
        />

        <Divider sx={{ my: 2 }} />

        <TextField
          label="Name"
          fullWidth
          margin="normal"
          value={profile.name || ""}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
        />
        <TextField
          label="Username"
          fullWidth
          margin="normal"
          value={profile.username || ""}
          onChange={(e) => setProfile({ ...profile, username: e.target.value })}
        />
        <TextField
          label="Email"
          fullWidth
          margin="normal"
          value={profile.email || ""}
          InputProps={{ readOnly: true }}
          helperText="Email changes require verification (handled in Email Change flow)"
        />

        {error && (
          <Typography color="error" sx={{ mt: 1 }}>
            {error}
          </Typography>
        )}

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mt: 2 }}
        >
          <Button
            variant="contained"
            onClick={handleUpdate}
            disabled={saving}
            fullWidth
          >
            {saving ? "Saving…" : "Update"}
          </Button>
          <Button variant="outlined" color="secondary" onClick={skip} fullWidth>
            Skip for now
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}
