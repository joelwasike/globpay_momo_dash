import { useState, useEffect } from 'react';

// material-ui
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project imports
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import MonthlyBarChart from 'sections/dashboard/default/MonthlyBarChart';
import ReportAreaChart from 'sections/dashboard/default/ReportAreaChart';
import UniqueVisitorCard from 'sections/dashboard/default/UniqueVisitorCard';
import SaleReportCard from 'sections/dashboard/default/SaleReportCard';
import OrdersTable from 'sections/dashboard/default/OrdersTable';

// Context
import { useAuth } from 'contexts/AuthContext';

// Normalize API transaction (camelCase) to snake_case for existing components
function normalizeTransaction(t) {
  if (!t) return t;
  return {
    id: t.id,
    amount: t.amount,
    currency: t.currency,
    date_added: t.dateAdded,
    transaction_status: t.transactionStatus,
    transaction_report: t.transactionReport,
    external_id: t.externalId,
    secure_id: t.secureId,
    source_of_funds: t.sourceOfFunds,
    msisdn: t.msisdn,
    net_amount: t.netAmount,
    merchant_request_id: t.merchantRequestID,
    checkout_request_id: t.checkoutRequestID,
    response_description: t.responseDescription
  };
}

export default function DashboardDefault() {
  const { api } = useAuth();
  const [overview, setOverview] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [dashboardRes, txRes] = await Promise.all([
          api.get('/api/v1/merchant/dashboard'),
          api.get('/api/v1/merchant/transactions', { params: { page: 1, page_size: 50 } })
        ]);
        if (cancelled) return;

        setOverview(dashboardRes.data.overview || {});
        const list = txRes.data.transactions || [];
        setRecentTransactions(list.map(normalizeTransaction));
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || 'Failed to load dashboard');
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
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Grid container spacing={2}>
        <Grid size={12}>
          <Typography variant="h5">Dashboard</Typography>
        </Grid>
        <Grid size={12}>
          <Typography color="error">{error}</Typography>
        </Grid>
      </Grid>
    );
  }

  const o = overview || {};
  const totalTransactions = o.totalTransactions ?? 0;
  const totalCollected = o.totalCollected ?? 0;
  const totalWithdrawn = o.totalWithdrawn ?? 0;
  const totalFailedCount = o.totalFailedCount ?? 0;
  const successCount = totalTransactions - totalFailedCount - (recentTransactions.filter((t) => t.transaction_status === 'PENDING').length);
  const successRate = totalTransactions > 0 ? ((totalTransactions - totalFailedCount) / totalTransactions * 100).toFixed(1) : 0;

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Dashboard</Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce
          title="Total Collected"
          count={String(totalCollected)}
          extra={`${o.totalTransactions ?? 0} transactions`}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce
          title="Total Withdrawn"
          count={String(totalWithdrawn)}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce
          title="Total Failed"
          count={String(totalFailedCount)}
          color="error"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce
          title="Total Transactions"
          count={String(totalTransactions)}
          extra={`${successRate}% success`}
        />
      </Grid>

      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <UniqueVisitorCard transactions={recentTransactions} />
      </Grid>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid>
            <Typography variant="h5">Weekly Overview</Typography>
          </Grid>
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Typography variant="h6" color="text.secondary">
              Last 7 days
            </Typography>
          </Box>
          <MonthlyBarChart transactions={recentTransactions} />
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid>
            <Typography variant="h5">Recent Orders</Typography>
          </Grid>
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <OrdersTable transactions={recentTransactions} />
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid>
            <Typography variant="h5">Report</Typography>
          </Grid>
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <ReportAreaChart transactions={recentTransactions} />
        </MainCard>
      </Grid>

      <Grid size={12}>
        <SaleReportCard transactions={recentTransactions} />
      </Grid>
    </Grid>
  );
}
