import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// project imports
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import { useAuth } from 'contexts/AuthContext';

// Use same source as dashboard: transaction-based totals from /api/v1/merchant/dashboard
export default function BalancePage() {
  const { api } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/api/v1/merchant/dashboard');
        if (!cancelled) {
          setOverview(res.data?.overview || {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || 'Failed to load balance');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [api]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Grid container spacing={2}>
        <Grid size={12}>
          <Typography variant="h5">Balance</Typography>
        </Grid>
        <Grid size={12}>
          <Alert severity="error">{error}</Alert>
        </Grid>
      </Grid>
    );
  }

  const totalCollected = overview?.totalCollected ?? 0;
  const totalWithdrawn = overview?.totalWithdrawn ?? 0;
  // Available = total collected minus total withdrawn (same logic as dashboard)
  const availableBalance = Math.max(0, Number(totalCollected) - Number(totalWithdrawn));

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Balance</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Total Collected"
          count={String(totalCollected)}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Total Withdrawn"
          count={String(totalWithdrawn)}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Available Balance"
          count={String(availableBalance)}
        />
      </Grid>
    </Grid>
  );
}
