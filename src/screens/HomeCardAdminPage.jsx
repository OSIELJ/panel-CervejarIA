import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
  Snackbar,
  LinearProgress,
  Card,
  CardMedia,
  CardActions
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import { getHomeCardImage, uploadHomeCardImage, deleteHomeCardImage } from '../services/homeCardService';

const HomeCardAdminPage = () => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    loadImage();
  }, []);

  const loadImage = async () => {
    try {
      setLoading(true);
      const url = await getHomeCardImage();
      setImageUrl(url);
      setImagePreview(url || '');
    } catch (err) {
      setError('Erro ao carregar imagem: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem.');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);
      setError('');

      const url = await uploadHomeCardImage(file, (progress) => {
        setUploadProgress(progress);
      });

      setImageUrl(url);
      setImagePreview(url);
      setSuccess('Imagem do cartão da home atualizada com sucesso!');
      await loadImage();
    } catch (err) {
      setError('Erro ao fazer upload: ' + err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      event.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja remover a imagem do cartão da home?')) {
      return;
    }

    try {
      await deleteHomeCardImage();
      setImageUrl(null);
      setImagePreview('');
      setSuccess('Imagem removida com sucesso!');
      await loadImage();
    } catch (err) {
      setError('Erro ao remover imagem: ' + err.message);
    }
  };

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
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Imagem do Cartão da Home
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Upload de Imagem
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Esta imagem será exibida no cartão da home do app. Apenas uma imagem pode ser definida. Ao fazer upload de uma nova, a anterior será substituída.
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="upload-home-image"
            type="file"
            onChange={handleFileSelect}
            disabled={uploading}
          />
          <label htmlFor="upload-home-image">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUploadIcon />}
              disabled={uploading}
              fullWidth
            >
              {imageUrl ? 'Substituir Imagem' : 'Selecionar Imagem'}
            </Button>
          </label>
        </Box>

        {uploading && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress variant="determinate" value={uploadProgress} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              {Math.round(uploadProgress)}% concluído
            </Typography>
          </Box>
        )}
      </Paper>

      {imagePreview && (
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Imagem Atual
          </Typography>
          <Card>
            <CardMedia
              component="img"
              height="400"
              image={imagePreview}
              alt="Cartão da Home"
              sx={{ objectFit: 'contain' }}
            />
            <CardActions>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleDelete}
                fullWidth
              >
                Remover Imagem
              </Button>
            </CardActions>
          </Card>
        </Paper>
      )}

      {!imagePreview && (
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Nenhuma imagem definida. Faça upload de uma imagem acima.
          </Typography>
        </Paper>
      )}

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Container>
  );
};

export default HomeCardAdminPage;

