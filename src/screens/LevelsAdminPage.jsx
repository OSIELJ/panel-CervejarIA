import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  List,
  ListItem,
  IconButton,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
  Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { getLevels, updateLevel } from '../services/levelsService';

const LevelsAdminPage = () => {
  const [levels, setLevels] = useState({
    bronze: { title: '', range: '', minPointsToMaintain: '', perks: [] },
    silver: { title: '', range: '', minPointsToMaintain: '', perks: [] },
    gold: { title: '', range: '', minPointsToMaintain: '', perks: [] }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadLevels();
  }, []);

  const loadLevels = async () => {
    try {
      setLoading(true);
      const data = await getLevels();
      setLevels(data);
    } catch (err) {
      setError('Erro ao carregar níveis: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLevelChange = (levelId, field, value) => {
    setLevels(prev => ({
      ...prev,
      [levelId]: {
        ...prev[levelId],
        [field]: value
      }
    }));
  };

  const handleAddPerk = (levelId) => {
    setLevels(prev => ({
      ...prev,
      [levelId]: {
        ...prev[levelId],
        perks: [...prev[levelId].perks, '']
      }
    }));
  };

  const handlePerkChange = (levelId, index, value) => {
    setLevels(prev => ({
      ...prev,
      [levelId]: {
        ...prev[levelId],
        perks: prev[levelId].perks.map((perk, i) => i === index ? value : perk)
      }
    }));
  };

  const handleRemovePerk = (levelId, index) => {
    setLevels(prev => ({
      ...prev,
      [levelId]: {
        ...prev[levelId],
        perks: prev[levelId].perks.filter((_, i) => i !== index)
      }
    }));
  };

  const handleSave = async (levelId) => {
    try {
      setSaving(prev => ({ ...prev, [levelId]: true }));
      setError('');
      
      // Prepara os dados, removendo minPointsToMaintain se estiver vazio
      const dataToSave = { ...levels[levelId] };
      if (!dataToSave.minPointsToMaintain || dataToSave.minPointsToMaintain === '') {
        delete dataToSave.minPointsToMaintain;
      }
      
      await updateLevel(levelId, dataToSave);
      
      setSuccess(`Nível ${levelId.charAt(0).toUpperCase() + levelId.slice(1)} salvo com sucesso!`);
    } catch (err) {
      setError('Erro ao salvar: ' + err.message);
    } finally {
      setSaving(prev => ({ ...prev, [levelId]: false }));
    }
  };

  const levelConfig = [
    { id: 'bronze', label: 'Bronze', color: '#cd7f32' },
    { id: 'silver', label: 'Prata', color: '#c0c0c0' },
    { id: 'gold', label: 'Ouro', color: '#ffd700' }
  ];

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Gerenciar Níveis de Fidelidade
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {levelConfig.map((config) => {
          const level = levels[config.id];
          
          return (
            <Grid item xs={12} md={4} key={config.id}>
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  borderTop: `4px solid ${config.color}`
                }}
              >
                <Typography variant="h5" gutterBottom sx={{ color: config.color }}>
                  {config.label}
                </Typography>
                
                <Divider sx={{ my: 2 }} />

                <TextField
                  fullWidth
                  label="Título"
                  value={level.title}
                  onChange={(e) => handleLevelChange(config.id, 'title', e.target.value)}
                  margin="normal"
                />

                <TextField
                  fullWidth
                  label="Faixa de Pontos"
                  value={level.range}
                  onChange={(e) => handleLevelChange(config.id, 'range', e.target.value)}
                  margin="normal"
                  placeholder="ex: 0 - 100 pontos"
                />

                <TextField
                  fullWidth
                  label="Pontos Mínimos para Manter Nível (Opcional)"
                  value={level.minPointsToMaintain || ''}
                  onChange={(e) => handleLevelChange(config.id, 'minPointsToMaintain', e.target.value)}
                  margin="normal"
                  placeholder="ex: 50 pontos"
                  type="number"
                  helperText="Deixe vazio se não houver limite mínimo"
                />

                <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                  Benefícios:
                </Typography>

                <List dense>
                  {level.perks.map((perk, index) => (
                    <ListItem
                      key={index}
                      sx={{ px: 0 }}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          onClick={() => handleRemovePerk(config.id, index)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      }
                    >
                      <TextField
                        fullWidth
                        size="small"
                        value={perk}
                        onChange={(e) => handlePerkChange(config.id, index, e.target.value)}
                        placeholder="Digite um benefício..."
                      />
                    </ListItem>
                  ))}
                </List>

                <Button
                  startIcon={<AddIcon />}
                  onClick={() => handleAddPerk(config.id)}
                  sx={{ mt: 1, mb: 2 }}
                  size="small"
                >
                  Adicionar Benefício
                </Button>

                <Button
                  variant="contained"
                  fullWidth
                  startIcon={saving[config.id] ? <CircularProgress size={20} /> : <SaveIcon />}
                  onClick={() => handleSave(config.id)}
                  disabled={saving[config.id]}
                  sx={{ mt: 2 }}
                >
                  {saving[config.id] ? 'Salvando...' : `Salvar ${config.label}`}
                </Button>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Container>
  );
};

export default LevelsAdminPage;

