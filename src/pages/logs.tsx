import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Button,
  Stack,
} from "@mui/material";
import { useRouter } from "next/router";
import TriggerErrorButton from "@/components/triggerError";

export default function Logs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token") || "";
        const res = await fetch("http://localhost:3000/api/admin/logs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json().catch(() => ({}));
        const arr = body?.data?.logs ?? body?.logs ?? [];
        setLogs(Array.isArray(arr) ? arr : []);
      } catch {
        setError("Failed to load logs");
        setLogs([]);
      }
    };
    load();
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      sessionStorage.clear();
      router.push("/login");
    } catch {}
    router.push("/login?logged_out=1");
  };

  const goToProfile = () => {
    router.push("/profile");
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Typography variant="h5">Error Logs (Admin Only)</Typography>
          <Button variant="outlined" color="secondary" onClick={handleLogout}>
            Logout
          </Button>
          <Button variant="outlined" color="secondary" onClick={goToProfile}>
            Profile{" "}
          </Button>
        </Stack>

        {error && <Typography color="error">{error}</Typography>}
        <Paper sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>URL</TableCell>
                <TableCell>Method</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Stack</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(logs || []).map((log, idx) => (
                <TableRow key={idx}>
                  <TableCell>{log.url}</TableCell>
                  <TableCell>{log.method}</TableCell>
                  <TableCell>{log.status}</TableCell>
                  <TableCell>{log.message}</TableCell>
                  <TableCell
                    sx={{
                      maxWidth: 320,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {log.stack}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Box>
      <TriggerErrorButton />
    </Container>
  );
}
