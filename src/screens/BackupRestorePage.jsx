import { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Alert,
  Snackbar,
  LinearProgress,
  Card,
  CardContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {
  exportToJson,
  downloadJsonFile,
  importData,
  readJsonFile,
  validateBackupFormat
} from '../services/backupService';

const BackupRestorePage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [progress, setProgress] = useState(0);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [importStats, setImportStats] = useState(null);
  const [importDialogStatsOpen, setImportDialogStatsOpen] = useState(false);

  const handleExport = async () => {
    try {
      setLoading(true);
      setError('');
      setProgress(0);
      
      const jsonString = await exportToJson();
      const filename = `firebase-backup-${new Date().toISOString().split('T')[0]}.json`;
      
      downloadJsonFile(jsonString, filename);
      setSuccess('Backup exportado com sucesso!');
    } catch (err) {
      setError('Erro ao exportar backup: ' + err.message);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleImportClick = () => {
    setImportDialogOpen(true);
  };

  const handleImportConfirm = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) {
        setImportDialogOpen(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        setProgress(0);
        setImportDialogOpen(false);

        // Lê o arquivo
        const importDataObj = await readJsonFile(file);
        
        // Valida o formato
        const validation = validateBackupFormat(importDataObj);
        if (!validation.valid) {
          throw new Error('Formato de arquivo inválido: ' + validation.errors.join(', '));
        }

        // Importa os dados
        const stats = await importData(
          importDataObj,
          overwrite,
          (collection, current, total) => {
            const percent = (current / total) * 100;
            setProgress(percent);
          }
        );

        setImportStats(stats);
        setImportDialogStatsOpen(true);
        setSuccess(`Importação concluída! ${stats.imported} documentos importados.`);
      } catch (err) {
        setError('Erro ao importar backup: ' + err.message);
      } finally {
        setLoading(false);
        setProgress(0);
      }
    };

    input.click();
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Backup e Restauração
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Exportação */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CloudDownloadIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                <Box>
                  <Typography variant="h5" gutterBottom>
                    Exportar Dados
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Faça backup de todos os dados do Firestore
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="body2" sx={{ mb: 3 }}>
                Esta operação exporta todas as coleções do Firestore para um arquivo JSON:
                <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                  <li>QR Codes</li>
                  <li>Níveis de Fidelidade</li>
                  <li>Produtos (Cervejas)</li>
                  <li>Imagens do Carrossel</li>
                  <li>Imagens do Clube</li>
                  <li>Imagens do Cardápio</li>
                  <li>Configurações</li>
                </ul>
              </Typography>

              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={handleExport}
                disabled={loading}
                fullWidth
                size="large"
              >
                Exportar Backup
              </Button>

              {loading && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Importação */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CloudUploadIcon sx={{ fontSize: 40, color: 'secondary.main', mr: 2 }} />
                <Box>
                  <Typography variant="h5" gutterBottom>
                    Importar Dados
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Restaure dados de um arquivo JSON
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="body2" sx={{ mb: 3 }}>
                Importe dados de um backup anterior. Você pode escolher:
                <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                  <li><strong>Sobrescrever:</strong> Substitui documentos existentes</li>
                  <li><strong>Pular existentes:</strong> Mantém documentos já existentes</li>
                </ul>
              </Typography>

              <Button
                variant="contained"
                color="secondary"
                startIcon={<UploadIcon />}
                onClick={handleImportClick}
                disabled={loading}
                fullWidth
                size="large"
              >
                Importar Backup
              </Button>

              {loading && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress variant="determinate" value={progress} />
                  <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
                    {Math.round(progress)}% concluído
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Informações */}
      <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          ⚠️ Informações Importantes
        </Typography>
        <Typography variant="body2" component="div">
          <ul>
            <li>O backup exporta apenas os dados do Firestore, não inclui arquivos do Storage</li>
            <li>URLs de imagens são preservadas, mas os arquivos devem estar no Storage</li>
            <li>Recomenda-se fazer backup regularmente antes de grandes mudanças</li>
            <li>A importação pode demorar dependendo da quantidade de dados</li>
            <li>Certifique-se de ter conexão estável com o Firebase durante a importação</li>
          </ul>
        </Typography>
      </Paper>

      {/* Dialog de Confirmação de Importação */}
      <Dialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)}>
        <DialogTitle>Importar Backup</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Escolha como deseja importar os dados:
          </DialogContentText>
          <Box sx={{ mt: 2 }}>
            <Button
              variant={overwrite ? 'contained' : 'outlined'}
              onClick={() => setOverwrite(true)}
              fullWidth
              sx={{ mb: 1 }}
            >
              Sobrescrever documentos existentes
            </Button>
            <Button
              variant={!overwrite ? 'contained' : 'outlined'}
              onClick={() => setOverwrite(false)}
              fullWidth
            >
              Pular documentos já existentes
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleImportConfirm} variant="contained">
            Continuar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de Estatísticas de Importação */}
      <Dialog 
        open={importDialogStatsOpen} 
        onClose={() => setImportDialogStatsOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resultado da Importação</DialogTitle>
        <DialogContent>
          {importStats && (
            <List>
              <ListItem>
                <ListItemText 
                  primary="Total de Documentos"
                  secondary={importStats.total}
                />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText 
                  primary="Importados"
                  secondary={importStats.imported}
                  primaryTypographyProps={{ color: 'success.main' }}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Ignorados"
                  secondary={importStats.skipped}
                  primaryTypographyProps={{ color: 'text.secondary' }}
                />
              </ListItem>
              {importStats.errors > 0 && (
                <ListItem>
                  <ListItemText 
                    primary="Erros"
                    secondary={importStats.errors}
                    primaryTypographyProps={{ color: 'error.main' }}
                  />
                </ListItem>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ px: 2, mb: 1 }}>
                Por Coleção:
              </Typography>
              {Object.entries(importStats.collections).map(([collection, stats]) => (
                <ListItem key={collection}>
                  <ListItemText 
                    primary={collection}
                    secondary={`${stats.imported} importados, ${stats.skipped} ignorados${stats.errors > 0 ? `, ${stats.errors} erros` : ''}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialogStatsOpen(false)} variant="contained">
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Container>
  );
};

export default BackupRestorePage;

