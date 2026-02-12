import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// project imports
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import { useAuth } from 'contexts/AuthContext';

export default function BalancePage() {
  const { api } = useAuth();
  const [payins, setPayins] = useState(null);
  const [payouts, setPayouts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [payinsRes, payoutsRes] = await Promise.all([
          api.get('/api/v1/merchant/balance/payins'),
          api.get('/api/v1/merchant/balance/payouts')
        ]);
        if (!cancelled) {
          setPayins(payinsRes.data);
          setPayouts(payoutsRes.data);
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

  const payinsTotal = payins?.Balances?.totalBalance ?? payins?.totalBalance ?? 0;
  const payoutsTotal = payouts?.Balances?.totalBalance ?? payouts?.totalBalance ?? 0;
  const currency = payins?.Balances?.baseCurrency ?? payouts?.Balances?.baseCurrency ?? 'USD';

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Balance</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Payins Balance"
          count={`${currency} ${Number(payinsTotal).toLocaleString()}`}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Payouts Balance"
          count={`${currency} ${Number(payoutsTotal).toLocaleString()}`}
        />
      </Grid>
    </Grid>
  );
}
