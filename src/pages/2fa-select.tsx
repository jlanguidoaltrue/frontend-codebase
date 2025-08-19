import { useState } from "react";
import {
  Button,
  Container,
  Typography,
  Box,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Stack,
  Alert,
} from "@mui/material";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";

type TotpSetupResponse = {
  // shape is flexible; support common fields
  otpauthUrl?: string;
  qrDataUrl?: string; // data:image/png;base64,...
  qr?: string; // sometimes APIs use 'qr'
  secret?: string;
};

export default function TwoFASelect() {
  const [method, setMethod] = useState<"email" | "sms" | "totp">("email");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // TOTP-only UI state
  const [totp, setTotp] = useState<TotpSetupResponse | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const router = useRouter();
  const { logout } = useAuth();

  const handleSendCode = async () => {
    setError("");
    setSent(false);
    setTotp(null);
    setVerified(false);

    try {
      const token = localStorage.getItem("token") || "";
      if (!token) throw new Error("Not authenticated");

      if (method === "totp") {
        // Request TOTP secret + QR from backend
        const res = await fetch(
          "http://localhost:3000/api/user/mfa/setup/totp",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data: TotpSetupResponse & { message?: string } = await res.json();
        if (!res.ok)
          throw new Error(data?.message || "Failed to start TOTP setup");

        // Save method for later (good practice), but keep user here for inline verify
        sessionStorage.setItem("mfaMethod", "totp");
        setTotp({
          otpauthUrl: data.otpauthUrl,
          qrDataUrl: data.qrDataUrl || data.qr, // support both field names
          secret: data.secret,
        });
        return;
      }

      // Email or SMS → send code & redirect to /2fa
      const res = await fetch(
        `http://localhost:3000/api/user/mfa/setup/${method}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to send 2FA code");

      setSent(true);
      sessionStorage.setItem("mfaMethod", method);
      setTimeout(() => router.push("/2fa"), 600);
    } catch (err: any) {
      setError(err.message || "Failed to start 2FA");
    }
  };

  const handleVerifyTotp = async () => {
    setError("");
    setVerifying(true);
    try {
      const token = localStorage.getItem("token") || "";
      if (!token) throw new Error("Not authenticated");
      if (!totpCode || totpCode.trim().length < 6)
        throw new Error("Enter the 6-digit code");

      const res = await fetch(
        "http://localhost:3000/api/user/mfa/verify/totp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ token: String(totpCode) }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Invalid 2FA token");

      setVerified(true);
      // optional: go somewhere
      setTimeout(() => router.push("/dashboard"), 800);
    } catch (err: any) {
      setError(err.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };
  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      sessionStorage.clear();
      router.push("/login");
    } catch {}
    router.push("/login?logged_out=1");
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8 }}>
        <Typography variant="h5" align="center">
          Choose 2FA Method
        </Typography>

        <RadioGroup
          value={method}
          onChange={(e) => setMethod(e.target.value as any)}
          sx={{ mt: 2 }}
        >
          <FormControlLabel
            value="email"
            control={<Radio />}
            label="Email (code)"
          />
          <FormControlLabel
            value="sms"
            control={<Radio />}
            label="SMS (code)"
          />
          <FormControlLabel
            value="totp"
            control={<Radio />}
            label="TOTP (Authenticator App)"
          />
        </RadioGroup>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        {sent && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Code sent! Redirecting…
          </Alert>
        )}

        {/* Primary action */}
        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 2 }}
          onClick={handleSendCode}
        >
          {method === "totp" ? "Generate QR" : "Send Code"}
        </Button>

        {/* TOTP inline setup/verify */}
        {method === "totp" && totp && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Scan this with Google Authenticator / Authy:
            </Typography>

            {/* Prefer QR from backend if provided */}
            {totp.qrDataUrl ? (
              <Box sx={{ display: "flex", justifyContent: "center", my: 1 }}>
                <img
                  src={totp.qrDataUrl}
                  alt="TOTP QR"
                  style={{ width: 220, height: 220 }}
                />
              </Box>
            ) : (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Your app didn’t return a QR image. Add the account using this
                  otpauth URL:
                </Typography>
                <Box
                  sx={{
                    p: 1,
                    bgcolor: "#f6f7f8",
                    borderRadius: 1,
                    wordBreak: "break-all",
                  }}
                >
                  <code>{totp.otpauthUrl || "(no otpauthUrl provided)"}</code>
                </Box>
              </>
            )}

            {totp.secret && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Secret: <b>{totp.secret}</b> (keep this safe)
              </Typography>
            )}

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mt: 2 }}
            >
              <TextField
                label="6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                inputProps={{ inputMode: "numeric", maxLength: 6 }}
                fullWidth
              />
              <Button
                variant="contained"
                onClick={handleVerifyTotp}
                disabled={verifying || totpCode.trim().length < 6}
              >
                {verifying ? "Verifying…" : "Verify"}
              </Button>
            </Stack>

            {verified && (
              <Alert severity="success" sx={{ mt: 2 }}>
                TOTP verified. 2FA is enabled for your account.
              </Alert>
            )}
          </Box>
        )}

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
