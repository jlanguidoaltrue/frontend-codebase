import { useState } from "react";
import { TextField, Button, Container, Typography, Box } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/router";

export default function TwoFA() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { logout } = useAuth();
  const router = useRouter();

  const handleVerify = async () => {
    setError("");
    setSuccess("");
    try {
      const token = localStorage.getItem("token") || "";
      if (!token) throw new Error("Missing login token. Please login again.");

      const res = await fetch("http://localhost:3000/api/user/mfa/verify/sms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: String(code) }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Verification failed");
      const newToken = json?.data?.token || json?.token;
      // Success: save access token and move on
      setSuccess("2FA Verified!");
      if (newToken) localStorage.setItem("token", newToken);
      sessionStorage.removeItem("mfaMethod");
      setSuccess("2FA Verified!");
      setTimeout(() => router.push("/profile"), 800);
    } catch (e: any) {
      setError(e.message || "Error verifying 2FA");
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8 }}>
        <Typography variant="h5" align="center">
          2FA Verification
        </Typography>
        <TextField
          label="Code"
          fullWidth
          margin="normal"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          inputProps={{ inputMode: "numeric" }}
        />
        {error && <Typography color="error">{error}</Typography>}
        {success && <Typography color="primary">{success}</Typography>}
        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 2 }}
          onClick={handleVerify}
          disabled={code.trim().length < 6}
        >
          Verify
        </Button>
        <Button
          variant="outlined"
          fullWidth
          sx={{ mt: 2 }}
          color="secondary"
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>
    </Container>
  );
}
