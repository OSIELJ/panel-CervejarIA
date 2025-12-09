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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {
  listProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage
} from '../services/productsService';

const ProductsAdminPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    style: '',
    name: '',
    abv: '',
    volume: '',
    available: true,
    imageUrl: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await listProducts();
      setProducts(data);
    } catch (err) {
      setError('Erro ao carregar produtos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        style: product.style || '',
        name: product.name || '',
        abv: product.abv?.toString() || '',
        volume: product.volume || '',
        available: product.available ?? true,
        imageUrl: product.imageUrl || ''
      });
      setImagePreview(product.imageUrl || '');
    } else {
      setEditingProduct(null);
      setFormData({
        style: '',
        name: '',
        abv: '',
        volume: '',
        available: true,
        imageUrl: ''
      });
      setImagePreview('');
    }
    setSelectedImage(null);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProduct(null);
    setSelectedImage(null);
    setImagePreview('');
    setFormData({
      style: '',
      name: '',
      abv: '',
      volume: '',
      available: true,
      imageUrl: ''
    });
  };

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem.');
      return;
    }

    setSelectedImage(file);
    
    // Criar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      setError('');
      
      // Validação
      if (!formData.name.trim() || !formData.style.trim() || !formData.abv || !formData.volume.trim()) {
        setError('Preencha todos os campos obrigatórios');
        return;
      }

      const abvValue = parseFloat(formData.abv);
      if (isNaN(abvValue) || abvValue < 0) {
        setError('ABV deve ser um número válido');
        return;
      }

      let imageUrl = formData.imageUrl;

      // Upload de imagem se houver
      if (selectedImage) {
        setUploading(true);
        setUploadProgress(0);
        try {
          imageUrl = await uploadProductImage(selectedImage, (progress) => {
            setUploadProgress(progress);
          });
        } catch (uploadError) {
          setError('Erro ao fazer upload da imagem: ' + uploadError.message);
          setUploading(false);
          return;
        }
        setUploading(false);
        setUploadProgress(0);
      }

      const productData = {
        style: formData.style.trim(),
        name: formData.name.trim(),
        abv: abvValue,
        volume: formData.volume.trim(),
        available: formData.available,
        imageUrl: imageUrl
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setSuccess('Produto atualizado com sucesso!');
      } else {
        await addProduct(productData);
        setSuccess('Produto adicionado com sucesso!');
      }

      handleCloseDialog();
      await loadProducts();
    } catch (err) {
      setError('Erro ao salvar produto: ' + err.message);
    }
  };

  const handleDelete = async (id, imageUrl) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) {
      return;
    }

    try {
      await deleteProduct(id, imageUrl);
      setSuccess('Produto excluído com sucesso!');
      await loadProducts();
    } catch (err) {
      setError('Erro ao excluir produto: ' + err.message);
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Gerenciar Produtos (Cervejas)
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Adicionar Produto
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {products.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Nenhum produto cadastrado. Adicione um produto acima.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product.id}>
              <Card elevation={3}>
                {product.imageUrl && (
                  <CardMedia
                    component="img"
                    height="200"
                    image={product.imageUrl}
                    alt={product.name}
                    sx={{ objectFit: 'cover' }}
                  />
                )}
                <Box sx={{ p: 2 }}>
                  <Typography variant="overline" color="text.secondary">
                    {product.style}
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {product.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ABV {product.abv}% · {product.volume}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      label={product.available ? 'Disponível' : 'Indisponível'}
                      color={product.available ? 'success' : 'error'}
                      size="small"
                    />
                  </Box>
                </Box>
                <CardActions>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenDialog(product)}
                  >
                    <EditIcon />
                  </IconButton>
                  <Box sx={{ flexGrow: 1 }} />
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(product.id, product.imageUrl)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Dialog de Adicionar/Editar */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingProduct ? 'Editar Produto' : 'Adicionar Produto'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Nome da Cerveja"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />

            <FormControl fullWidth required>
              <InputLabel>Estilo</InputLabel>
              <Select
                value={formData.style}
                label="Estilo"
                onChange={(e) => setFormData({ ...formData, style: e.target.value })}
              >
                <MenuItem value="IPA">IPA</MenuItem>
                <MenuItem value="Stout">Stout</MenuItem>
                <MenuItem value="Pale Ale">Pale Ale</MenuItem>
                <MenuItem value="Wheat Beer">Wheat Beer</MenuItem>
                <MenuItem value="Lager">Lager</MenuItem>
                <MenuItem value="Pilsner">Pilsner</MenuItem>
                <MenuItem value="Porter">Porter</MenuItem>
                <MenuItem value="Outro">Outro</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="ABV (%)"
              type="number"
              value={formData.abv}
              onChange={(e) => setFormData({ ...formData, abv: e.target.value })}
              fullWidth
              required
              inputProps={{ step: 0.1, min: 0 }}
              helperText="Ex: 6.5"
            />

            <TextField
              label="Volume"
              value={formData.volume}
              onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
              fullWidth
              required
              helperText="Ex: 440ml, 330ml"
            />

            <Box>
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="upload-image"
                type="file"
                onChange={handleImageSelect}
                disabled={uploading}
              />
              <label htmlFor="upload-image">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<CloudUploadIcon />}
                  disabled={uploading}
                  fullWidth
                >
                  {selectedImage ? 'Trocar Imagem' : 'Selecionar Imagem'}
                </Button>
              </label>
              {uploading && (
                <Box sx={{ mt: 1 }}>
                  <LinearProgress variant="determinate" value={uploadProgress} />
                  <Typography variant="caption" sx={{ mt: 0.5 }}>
                    {Math.round(uploadProgress)}% concluído
                  </Typography>
                </Box>
              )}
            </Box>

            {imagePreview && (
              <Box>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    width: '100%',
                    maxHeight: '200px',
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                />
              </Box>
            )}

            <TextField
              label="URL da Imagem (opcional)"
              value={formData.imageUrl}
              onChange={(e) => {
                setFormData({ ...formData, imageUrl: e.target.value });
                if (e.target.value) {
                  setImagePreview(e.target.value);
                }
              }}
              fullWidth
              helperText="Ou cole uma URL de imagem"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                />
              }
              label="Disponível"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={uploading}>
            {editingProduct ? 'Salvar' : 'Adicionar'}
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

export default ProductsAdminPage;

