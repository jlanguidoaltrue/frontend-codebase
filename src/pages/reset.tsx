import { useState } from 'react';
import { TextField, Button, Container, Typography, Box } from '@mui/material';

export default function Reset() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async () => {
    setError(''); setSuccess('');
    try {
      const res = await fetch('http://localhost:3000/api/user/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccess('Reset email sent!');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8 }}>
        <Typography variant="h5" align="center">Password Reset</Typography>
        <TextField label="Email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} />
        {error && <Typography color="error">{error}</Typography>}
        {success && <Typography color="primary">{success}</Typography>}
        <Button variant="contained" fullWidth sx={{ mt: 2 }} onClick={handleReset}>Send Reset Email</Button>
      </Box>
    </Container>
  );
}
