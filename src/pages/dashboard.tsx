import { useEffect, useState } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Avatar,
  Chip,
  Stack,
  Divider,
  Skeleton,
} from "@mui/material";
import { useRouter } from "next/router";
import Grid from "@mui/material/Grid";
type User = {
  _id?: string;
  name?: string;
  username?: string;
  email?: string;
  role?: string;
  avatar?: string;
  mfaEnabled?: boolean;
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string>("");
  const router = useRouter();

  // redirect to /login if no token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    const load = async () => {
      try {
        const res = await fetch(
          `http://localhost:3000/api/user/profile?ts=${Date.now()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Cache-Control": "no-cache",
            },
          }
        );
        const body = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(
            body?.error || body?.message || "Failed to load profile"
          );
        const u = body?.data?.user ?? body?.user ?? body;
        setUser(u);
      } catch (e: any) {
        setErr(e.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const goEdit = () => router.push("/profile");
  const goLogs = () => router.push("/logs");

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      sessionStorage.clear();
      router.push("/login?logged_out=1");
    } catch {}
    router.push("/login?logged_out=1");
  };
  const gotToLogs = () => {
    router.push("/logs");
  };

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          mt: 8,
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          Dashboard
        </Typography>
        <Button variant="outlined" color="secondary" onClick={handleLogout}>
          Logout
        </Button>
        <Button variant="outlined" color="secondary" onClick={gotToLogs}>
          Logs
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Card sx={{ p: 2 }}>
          <CardContent>
            <Stack direction="row" spacing={2} alignItems="center">
              {loading ? (
                <Skeleton variant="circular" width={80} height={80} />
              ) : (
                <Avatar
                  src={user?.avatar || undefined}
                  alt={user?.name || user?.username || "Avatar"}
                  sx={{ width: 80, height: 80 }}
                />
              )}
              <Box>
                <Typography variant="h6">
                  {loading ? (
                    <Skeleton width={180} />
                  ) : (
                    user?.name || user?.username || "—"
                  )}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {loading ? <Skeleton width={220} /> : user?.email}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  {loading ? (
                    <>
                      <Skeleton variant="rounded" width={60} height={24} />
                      <Skeleton variant="rounded" width={80} height={24} />
                    </>
                  ) : (
                    <>
                      <Chip
                        size="small"
                        label={user?.role || "user"}
                        color="primary"
                      />
                      <Chip
                        size="small"
                        label={user?.mfaEnabled ? "MFA: On" : "MFA: Off"}
                        color={user?.mfaEnabled ? "success" : "default"}
                        variant={user?.mfaEnabled ? "filled" : "outlined"}
                      />
                    </>
                  )}
                </Stack>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Account Details
            </Typography>
            {loading ? (
              <>
                <Skeleton width="60%" />
                <Skeleton width="40%" />
                <Skeleton width="50%" />
              </>
            ) : (
              <Stack spacing={0.5}>
                <Row label="Name" value={user?.name || "—"} />
                <Row label="Username" value={user?.username || "—"} />
                <Row label="Email" value={user?.email || "—"} />
                <Row label="Role" value={user?.role || "user"} />
              </Stack>
            )}
            {err && (
              <Typography color="error" sx={{ mt: 1 }}>
                {err}
              </Typography>
            )}
          </CardContent>

          <CardActions sx={{ justifyContent: "flex-end" }}>
            <Button variant="contained" onClick={goEdit}>
              Edit Profile
            </Button>
            {user?.role === "admin" && (
              <Button variant="outlined" onClick={goLogs}>
                View Logs
              </Button>
            )}
          </CardActions>
        </Card>
      </Grid>

      <Card sx={{ p: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <Button variant="outlined" onClick={goEdit}>
              Update Profile
            </Button>
            {user?.role === "admin" && (
              <Button variant="outlined" onClick={goLogs}>
                Open Admin Logs
              </Button>
            )}
            <Button variant="text" color="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="h6" gutterBottom>
            Overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back! This dashboard gives you a quick snapshot of your
            account. Use <b>Edit Profile</b> to update details, and if you’re an
            admin, review recent errors in <b>Admin Logs</b>.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.25 }}>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 100 }}>
        {label}:
      </Typography>
      <Typography variant="body2">{value}</Typography>
    </Stack>
  );
}
