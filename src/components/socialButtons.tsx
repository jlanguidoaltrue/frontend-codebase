import { Button, Stack } from "@mui/material";

export default function SocialButtons() {
  const api = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000";

  const qs = new URLSearchParams({ prompt: "select_account" }).toString();

  return (
    <Stack direction="column" spacing={1}>
      <Button
        variant="outlined"
        onClick={() =>
          (window.location.href = `${api}/api/auth/oauth/google?${qs}`)
        }
      >
        Continue with Google
      </Button>
      <Button
        variant="outlined"
        onClick={() =>
          (window.location.href = `${api}/api/auth/oauth/microsoft?${qs}`)
        }
      >
        Continue with Microsoft
      </Button>
      <Button
        variant="outlined"
        onClick={() =>
          (window.location.href = `${api}/api/auth/oauth/apple?${qs}`)
        }
      >
        Continue with Apple
      </Button>
    </Stack>
  );
}
