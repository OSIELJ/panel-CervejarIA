import { Box, Typography, Paper, Grid, Card, CardContent } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import QrCodeIcon from '@mui/icons-material/QrCode';

const Dashboard = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Painel de Controle
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Bem-vindo ao painel administrativo do clube de cervejas artesanais!
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <QrCodeIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                <Typography variant="h5">Gerar QR Code</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Crie QR codes para pontos de fidelidade. Escolha entre pontos fixos ou pontos por real.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <DashboardIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                <Typography variant="h5">Gerenciar QR Codes</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Visualize e gerencie todos os QR codes gerados. Acompanhe o uso e marque códigos como utilizados.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Ações Rápidas
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Use o menu de navegação à esquerda para acessar todas as funcionalidades:
        </Typography>
        <Box component="ul" sx={{ mt: 2, pl: 3 }}>
          <li>
            <Typography variant="body2">
              <strong>Gerar QR Code:</strong> Crie novos QR codes com pontos fixos ou cálculo de pontos por real
            </Typography>
          </li>
          <li>
            <Typography variant="body2">
              <strong>Lista de QR Codes:</strong> Visualize todos os QR codes gerados e gerencie seu status
            </Typography>
          </li>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;

