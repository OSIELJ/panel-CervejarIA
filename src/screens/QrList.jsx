import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Snackbar
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { listQrCodes, markAsUsed, deleteQrCode } from '../services/qrCodeService';

const QrList = () => {
  const [qrCodes, setQrCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState({});
  const [deleting, setDeleting] = useState({});
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadQrCodes();
  }, []);

  const loadQrCodes = async () => {
    setLoading(true);
    setError('');
    try {
      const codes = await listQrCodes();
      setQrCodes(codes);
    } catch (err) {
      setError(err.message || 'Falha ao carregar QR codes');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsUsed = async (docId) => {
    setUpdating({ ...updating, [docId]: true });
    try {
      await markAsUsed(docId);
      await loadQrCodes(); // Reload the list
      setSuccess('QR code marcado como usado!');
    } catch (err) {
      setError(err.message || 'Falha ao marcar QR code como usado');
    } finally {
      setUpdating({ ...updating, [docId]: false });
    }
  };

  const handleDelete = async (docId, token) => {
    if (!window.confirm('Tem certeza que deseja excluir este QR code? Esta ação não pode ser desfeita.')) {
      return;
    }

    setDeleting({ ...deleting, [docId]: true });
    setError('');
    try {
      await deleteQrCode(docId, token);
      // Remove imediatamente da lista local para feedback instantâneo
      setQrCodes(prev => prev.filter(qr => qr.id !== docId && qr.token !== token));
      // Recarrega para garantir sincronização
      await loadQrCodes();
      setSuccess('QR code excluído com sucesso!');
    } catch (err) {
      setError(err.message || 'Falha ao excluir QR code');
      // Recarrega mesmo em caso de erro para garantir estado correto
      await loadQrCodes();
    } finally {
      setDeleting({ ...deleting, [docId]: false });
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4">Lista de QR Codes</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Total: {qrCodes.length} QR code{qrCodes.length !== 1 ? 's' : ''} gerado{qrCodes.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={loadQrCodes} disabled={loading}>
          Atualizar
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Data de Criação</strong></TableCell>
              <TableCell><strong>Pontos</strong></TableCell>
              <TableCell><strong>Modo</strong></TableCell>
              <TableCell><strong>Detalhes</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Token</strong></TableCell>
              <TableCell><strong>Ações</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {qrCodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    Nenhum QR code encontrado. Gere seu primeiro QR code para começar.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              qrCodes.map((qr) => (
                <TableRow key={qr.id} hover>
                  <TableCell>{formatDate(qr.createdAt)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {qr.points}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={qr.mode === 'fixed' ? 'Fixo' : 'Por Real'}
                      color={qr.mode === 'fixed' ? 'primary' : 'secondary'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {qr.mode === 'per_real' && (
                      <Typography variant="body2" fontSize="0.75rem">
                        {qr.pointsPerReal} pts/R$ × R$ {qr.amountReais?.toFixed(2)}
                      </Typography>
                    )}
                    {qr.mode === 'fixed' && (
                      <Typography variant="body2" fontSize="0.75rem" color="text.secondary">
                        Valor fixo
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={qr.used ? 'Usado' : 'Disponível'}
                      color={qr.used ? 'default' : 'success'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontSize="0.7rem" sx={{ fontFamily: 'monospace' }}>
                      {qr.token.substring(0, 8)}...
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1} alignItems="center">
                      {!qr.used && (
                        <Tooltip title="Marcar como usado">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleMarkAsUsed(qr.id)}
                            disabled={updating[qr.id] || deleting[qr.id]}
                          >
                            {updating[qr.id] ? (
                              <CircularProgress size={20} />
                            ) : (
                              <CheckCircleIcon />
                            )}
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Excluir QR code">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(qr.id, qr.token)}
                          disabled={deleting[qr.id] || updating[qr.id]}
                        >
                          {deleting[qr.id] ? (
                            <CircularProgress size={20} />
                          ) : (
                            <DeleteIcon />
                          )}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Box>
  );
};

export default QrList;

