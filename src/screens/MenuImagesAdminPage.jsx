import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  CircularProgress,
  Alert,
  Snackbar,
  LinearProgress,
  Grid,
  TextField
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {
  listMenuImages,
  uploadMenuImage,
  deleteMenuImage,
  moveMenuImageUp,
  moveMenuImageDown
} from '../services/menuImagesService';

const MenuImagesAdminPage = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    try {
      setLoading(true);
      const data = await listMenuImages();
      setImages(data);
    } catch (err) {
      setError('Erro ao carregar imagens: ' + err.message);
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

      await uploadMenuImage(file, (progress) => {
        setUploadProgress(progress);
      });

      setSuccess('Imagem do cardápio adicionada com sucesso!');
      await loadImages();
    } catch (err) {
      setError('Erro ao fazer upload: ' + err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      event.target.value = '';
    }
  };

  const handleDelete = async (id, imageUrl) => {
    if (!window.confirm('Tem certeza que deseja excluir esta imagem do cardápio?')) {
      return;
    }

    try {
      await deleteMenuImage(id, imageUrl);
      setSuccess('Imagem excluída com sucesso!');
      await loadImages();
    } catch (err) {
      setError('Erro ao excluir imagem: ' + err.message);
    }
  };

  const handleMoveUp = async (id) => {
    try {
      await moveMenuImageUp(images, id);
      await loadImages();
      setSuccess('Ordem atualizada!');
    } catch (err) {
      setError('Erro ao mover imagem: ' + err.message);
    }
  };

  const handleMoveDown = async (id) => {
    try {
      await moveMenuImageDown(images, id);
      await loadImages();
      setSuccess('Ordem atualizada!');
    } catch (err) {
      setError('Erro ao mover imagem: ' + err.message);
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
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Imagens do Cardápio
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Adicionar Nova Imagem do Cardápio
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Adicione quantas imagens quiser. Atualmente há {images.length} imagem{images.length !== 1 ? 's' : ''} cadastrada{images.length !== 1 ? 's' : ''}.
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="upload-menu-image"
            type="file"
            onChange={handleFileSelect}
            disabled={uploading}
          />
          <label htmlFor="upload-menu-image">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUploadIcon />}
              disabled={uploading}
            >
              Selecionar Imagem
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

      {images.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Nenhuma imagem do cardápio cadastrada. Adicione uma imagem acima.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {images.map((image, index) => (
            <Grid item xs={12} sm={6} md={4} key={image.id}>
              <Card elevation={3}>
                <CardMedia
                  component="img"
                  height="200"
                  image={image.imageUrl}
                  alt={`Imagem do cardápio ${index + 1}`}
                  sx={{ objectFit: 'cover' }}
                />
                <Box sx={{ p: 1 }}>
                  <TextField
                    fullWidth
                    size="small"
                    value={image.imageUrl}
                    InputProps={{
                      readOnly: true,
                    }}
                    sx={{ mb: 1 }}
                  />
                </Box>
                <CardActions>
                  <IconButton
                    size="small"
                    onClick={() => handleMoveUp(image.id)}
                    disabled={index === 0}
                    title="Mover para cima"
                  >
                    <ArrowUpwardIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleMoveDown(image.id)}
                    disabled={index === images.length - 1}
                    title="Mover para baixo"
                  >
                    <ArrowDownwardIcon />
                  </IconButton>
                  <Box sx={{ flexGrow: 1 }} />
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(image.id, image.imageUrl)}
                    title="Excluir"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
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

export default MenuImagesAdminPage;

