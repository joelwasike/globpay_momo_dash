import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';

// material-ui
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

// project import
import MainCard from 'components/MainCard';
import { useAuth } from 'contexts/AuthContext';

// assets
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import MobileOutlined from '@ant-design/icons/MobileOutlined';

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
    response_description: t.responseDescription,
    impalaMerchantId: t.impalaMerchantId
  };
}

function getStatusChip(status) {
  const s = (status || '').toUpperCase();
  let color = 'default';
  let icon = <ClockCircleOutlined />;
  if (s === 'SUCCESS' || s === 'COMPLETED' || s === 'COMPLETE') {
    color = 'success';
    icon = <CheckCircleOutlined />;
  } else if (s === 'PENDING') {
    color = 'warning';
    icon = <ClockCircleOutlined />;
  } else if (s === 'FAILED') {
    color = 'error';
    icon = <CloseCircleOutlined />;
  }
  return (
    <Chip icon={icon} label={status || 'N/A'} color={color} size="small" variant="outlined" />
  );
}

function getTypeIcon(sourceOfFunds) {
  const src = (sourceOfFunds || '').toLowerCase();
  if (src.includes('pesa') || src.includes('mobile')) return <MobileOutlined style={{ fontSize: 20, color: '#1976d2' }} />;
  return <MobileOutlined style={{ fontSize: 20, color: '#616161' }} />;
}

// transaction_report: collection -> Collections, withdraw -> Disbursement
function getTransactionTypeLabel(transactionReport) {
  const r = (transactionReport || '').toLowerCase();
  if (r === 'collection') return 'Collections';
  if (r === 'withdraw') return 'Disbursement';
  return transactionReport || '—';
}

export default function TransactionsPage() {
  const { api } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 20,
    total_items: 0,
    total_pages: 0
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Filters (sent to API)
  const [status, setStatus] = useState('');
  const [report, setReport] = useState('');
  const [currency, setCurrency] = useState('');
  const [phone, setPhone] = useState('');
  const [externalId, setExternalId] = useState('');
  const [secureId, setSecureId] = useState('');
  const [sourceOfFunds, setSourceOfFunds] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, page_size: pageSize };
      if (status) params.status = status;
      if (report) params.report = report;
      if (currency) params.currency = currency;
      if (phone) params.phone = phone;
      if (externalId) params.externalId = externalId;
      if (secureId) params.secureId = secureId;
      if (sourceOfFunds) params.sourceOfFunds = sourceOfFunds;
      if (dateFrom) params.startDate = Math.floor(new Date(dateFrom).getTime() / 1000);
      if (dateTo) params.endDate = Math.floor(new Date(dateTo).getTime() / 1000);

      const res = await api.get('/api/v1/merchant/transactions', { params });
      const list = (res.data.transactions || []).map(normalizeTransaction);
      setTransactions(list);
      const p = res.data.pagination || {};
      setPagination({
        current_page: p.current_page ?? page,
        per_page: p.per_page ?? pageSize,
        total_items: p.total_items ?? list.length,
        total_pages: p.total_pages ?? 1
      });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [api, page, pageSize, status, report, currency, phone, externalId, secureId, sourceOfFunds, dateFrom, dateTo]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const clearFilters = () => {
    setStatus('');
    setReport('');
    setCurrency('');
    setPhone('');
    setExternalId('');
    setSecureId('');
    setSourceOfFunds('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const totalItems = pagination.total_items ?? 0;
  const totalPages = pagination.total_pages || 1;

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Transactions</Typography>
      </Grid>

      <Grid size={12}>
        <MainCard content={false}>
          <Box sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Stack direction="row" flexWrap="wrap" gap={2} alignItems="center">
                <TextField
                  select
                  size="small"
                  label="Status"
                  value={status}
                  onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="COMPLETE">Complete</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="FAILED">Failed</MenuItem>
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Type"
                  value={report}
                  onChange={(e) => { setReport(e.target.value); setPage(1); }}
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="collection">Collections</MenuItem>
                  <MenuItem value="withdraw">Disbursement</MenuItem>
                </TextField>
                <TextField
                  size="small"
                  label="Currency"
                  value={currency}
                  onChange={(e) => { setCurrency(e.target.value); setPage(1); }}
                  sx={{ minWidth: 100 }}
                />
                <TextField
                  size="small"
                  label="Phone"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setPage(1); }}
                  placeholder="Partial match"
                  sx={{ minWidth: 140 }}
                />
                <TextField
                  size="small"
                  label="External ID"
                  value={externalId}
                  onChange={(e) => { setExternalId(e.target.value); setPage(1); }}
                  sx={{ minWidth: 140 }}
                />
                <TextField
                  size="small"
                  label="Secure ID"
                  value={secureId}
                  onChange={(e) => { setSecureId(e.target.value); setPage(1); }}
                  sx={{ minWidth: 160 }}
                />
                <TextField
                  size="small"
                  label="Source"
                  value={sourceOfFunds}
                  onChange={(e) => { setSourceOfFunds(e.target.value); setPage(1); }}
                  sx={{ minWidth: 120 }}
                />
                <TextField
                  size="small"
                  type="datetime-local"
                  label="From"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                  InputLabelProps={{ shrink: true }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  size="small"
                  type="datetime-local"
                  label="To"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                  InputLabelProps={{ shrink: true }}
                  sx={{ minWidth: 200 }}
                />
                <Button variant="outlined" size="small" onClick={clearFilters}>
                  Clear filters
                </Button>
              </Stack>
            </Stack>
          </Box>
        </MainCard>
      </Grid>

      <Grid size={12}>
        <MainCard title={`Transactions (${totalItems} total)`} content={false}>
          {error && (
            <Box sx={{ p: 2 }}>
              <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
              <Button variant="outlined" onClick={loadTransactions}>Retry</Button>
            </Box>
          )}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Table size="small" sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Source</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Merchant Req ID</TableCell>
                    <TableCell>Secure ID</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {getTransactionTypeLabel(row.transaction_report)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {getTypeIcon(row.source_of_funds)}
                          <Typography variant="body2">{row.source_of_funds || 'N/A'}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell align="right">
                        {row.amount != null ? row.amount.toLocaleString() : ''} {row.currency}
                      </TableCell>
                      <TableCell>{getStatusChip(row.transaction_status)}</TableCell>
                      <TableCell sx={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.merchant_request_id || 'N/A'}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.secure_id || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {row.date_added ? format(new Date(row.date_added * 1000), 'MMM d, yyyy HH:mm') : 'N/A'}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<EyeOutlined />}
                          onClick={() => setSelectedTransaction(row)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {transactions.length === 0 && !loading && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No transactions found</Typography>
                </Box>
              )}

              {totalPages > 0 && (
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary">
                    Page {pagination.current_page} of {totalPages} · {totalItems} total
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Typography variant="body2">Per page:</Typography>
                    <TextField
                      select
                      size="small"
                      value={pageSize}
                      onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                      sx={{ minWidth: 70 }}
                    >
                      <MenuItem value={10}>10</MenuItem>
                      <MenuItem value={20}>20</MenuItem>
                      <MenuItem value={50}>50</MenuItem>
                      <MenuItem value={100}>100</MenuItem>
                    </TextField>
                    <Pagination
                      count={totalPages}
                      page={pagination.current_page}
                      onChange={(e, p) => setPage(p)}
                      color="primary"
                      size="small"
                      showFirstButton
                      showLastButton
                    />
                  </Stack>
                </Stack>
              )}
            </>
          )}
        </MainCard>
      </Grid>

      <Dialog open={!!selectedTransaction} onClose={() => setSelectedTransaction(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Transaction Details</DialogTitle>
        <DialogContent dividers>
          {selectedTransaction && (
            <Stack spacing={1.5} sx={{ pt: 1 }}>
              <Typography variant="body2"><strong>ID:</strong> {selectedTransaction.id}</Typography>
              <Typography variant="body2"><strong>External ID:</strong> {selectedTransaction.external_id || 'N/A'}</Typography>
              <Typography variant="body2"><strong>Secure ID:</strong> {selectedTransaction.secure_id || 'N/A'}</Typography>
              <Typography variant="body2"><strong>Amount:</strong> {selectedTransaction.amount} {selectedTransaction.currency}</Typography>
              <Typography variant="body2"><strong>Status:</strong> {selectedTransaction.transaction_status}</Typography>
              <Typography variant="body2"><strong>Type:</strong> {getTransactionTypeLabel(selectedTransaction.transaction_report)}</Typography>
              <Typography variant="body2"><strong>Source:</strong> {selectedTransaction.source_of_funds || 'N/A'}</Typography>
              <Typography variant="body2"><strong>Phone:</strong> {selectedTransaction.msisdn || 'N/A'}</Typography>
              <Typography variant="body2"><strong>Date:</strong> {selectedTransaction.date_added ? format(new Date(selectedTransaction.date_added * 1000), 'PPpp') : 'N/A'}</Typography>
              {selectedTransaction.response_description && (
                <Typography variant="body2"><strong>Response:</strong> {selectedTransaction.response_description}</Typography>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedTransaction(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
