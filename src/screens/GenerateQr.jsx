import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  CircularProgress,
  Card,
  CardContent
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { generateQrPayload, payloadToJson, QRCode, downloadQrAsPng } from '../utils/qrGenerator';
import { calculatePointsFromAmount, validatePoints, validateAmount, validatePointsPerReal } from '../utils/pointsCalculator';
import { createQrCodeEntry } from '../services/qrCodeService';

const MODE_FIXED = 'fixed';
const MODE_PER_REAL = 'per_real';

const GenerateQr = () => {
  const [mode, setMode] = useState(MODE_FIXED);
  const [fixedPoints, setFixedPoints] = useState('');
  const [pointsPerReal, setPointsPerReal] = useState('');
  const [amountReais, setAmountReais] = useState('');
  const [calculatedPoints, setCalculatedPoints] = useState(0);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleModeChange = (event, newMode) => {
    if (newMode !== null) {
      setMode(newMode);
      setQrCodeData(null);
      setError('');
      setSuccess('');
    }
  };

  const handleAmountChange = (value) => {
    setAmountReais(value);
    if (pointsPerReal && value) {
      setCalculatedPoints(
        calculatePointsFromAmount(parseFloat(pointsPerReal), parseFloat(value))
      );
    } else {
      setCalculatedPoints(0);
    }
  };

  const handlePointsPerRealChange = (value) => {
    setPointsPerReal(value);
    if (amountReais && value) {
      setCalculatedPoints(
        calculatePointsFromAmount(parseFloat(value), parseFloat(amountReais))
      );
    } else {
      setCalculatedPoints(0);
    }
  };

  const handleGenerate = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let totalPoints = 0;
      let pointsPerRealValue = null;
      let amountReaisValue = null;

      if (mode === MODE_FIXED) {
        const points = parseInt(fixedPoints);
        if (!validatePoints(points)) throw new Error('Insira pontos válidos.');
        totalPoints = points;

      } else {
        const ppr = parseFloat(pointsPerReal);
        const amount = parseFloat(amountReais);

        if (!validatePointsPerReal(ppr)) throw new Error('Pontos/Real inválido.');
        if (!validateAmount(amount)) throw new Error('Valor em reais inválido.');

        totalPoints = calculatePointsFromAmount(ppr, amount);
        pointsPerRealValue = ppr;
        amountReaisValue = amount;
      }

      const payload = generateQrPayload(
        totalPoints,
        amountReaisValue,
        pointsPerRealValue
      );

      const jsonPayload = payloadToJson(payload);

      const currentDate = new Date();
      
      // Salva no Firestore e localStorage
      try {
        await createQrCodeEntry({
          points: totalPoints,
          token: payload.token,
          mode: mode,
          pointsPerReal: pointsPerRealValue,
          amountReais: amountReaisValue
        });
        setSuccess('QR code gerado e salvo com sucesso!');
      } catch (err) {
        // Mesmo se der erro no Firestore, salva localmente
        console.warn('Erro ao salvar no Firestore (salvo localmente):', err);
        setSuccess('QR code gerado e salvo localmente!');
      }

      setQrCodeData({
        payload: jsonPayload,
        points: totalPoints,
        token: payload.token,
        amountReais: amountReaisValue,
        pointsPerReal: pointsPerRealValue,
        date: currentDate,
        mode: mode
      });
    } catch (err) {
      setError(err.message || 'Falha ao gerar QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (qrCodeData) {
      downloadQrAsPng('generated-qr-code', `qr-code-${qrCodeData.token}.png`);
    }
  };

  const formatDate = (date) =>
    date?.toLocaleString('pt-BR', { hour12: false }) ?? '';

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Gerar QR Code</Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <ToggleButtonGroup
          value={mode}
          exclusive
          fullWidth
          onChange={handleModeChange}
        >
          <ToggleButton value={MODE_FIXED}>Pontos Fixos</ToggleButton>
          <ToggleButton value={MODE_PER_REAL}>Pontos por Real</ToggleButton>
        </ToggleButtonGroup>

        {mode === MODE_FIXED ? (
          <TextField
            fullWidth
            label="Pontos"
            type="number"
            value={fixedPoints}
            onChange={(e) => setFixedPoints(e.target.value)}
            margin="normal"
          />
        ) : (
          <Box>
            <TextField
              fullWidth
              label="Pontos por Real"
              type="number"
              value={pointsPerReal}
              onChange={(e) => handlePointsPerRealChange(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Valor (R$)"
              type="number"
              value={amountReais}
              onChange={(e) => handleAmountChange(e.target.value)}
              margin="normal"
            />
            <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
              <Typography variant="h6" color="primary.contrastText">
                Total de Pontos Calculado: {calculatedPoints}
              </Typography>
            </Box>
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}

        <Button
          variant="contained"
          fullWidth
          onClick={handleGenerate}
          sx={{ mt: 3 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Gerar QR Code'}
        </Button>
      </Paper>

      {qrCodeData && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6">QR Code Gerado</Typography>

            <Box display="flex" flexDirection="column" alignItems="center">
              <Box id="generated-qr-code" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                <QRCode value={qrCodeData.payload} size={256} />
              </Box>

              <Typography variant="body1"><strong>Pontos:</strong> {qrCodeData.points}</Typography>

              {qrCodeData.amountReais && (
                <Typography variant="body1">
                  <strong>Valor:</strong> R$ {qrCodeData.amountReais.toFixed(2)}
                </Typography>
              )}

              <Typography variant="body1"><strong>Data:</strong> {formatDate(qrCodeData.date)}</Typography>

              <Typography variant="body2" sx={{ mt: 1 }}>Token: {qrCodeData.token}</Typography>

              <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleDownload}>
                Baixar QR Code
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default GenerateQr;
