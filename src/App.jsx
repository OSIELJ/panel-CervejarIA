import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/Layout';
import Dashboard from './screens/Dashboard';
import GenerateQr from './screens/GenerateQr';
import QrList from './screens/QrList';
import LevelsAdminPage from './screens/LevelsAdminPage';
import CarouselAdminPage from './screens/CarouselAdminPage';
import ProductsAdminPage from './screens/ProductsAdminPage';
import HomeCardAdminPage from './screens/HomeCardAdminPage';
import ClubImagesAdminPage from './screens/ClubImagesAdminPage';
import MenuImagesAdminPage from './screens/MenuImagesAdminPage';
import ReportsPage from './screens/ReportsPage';
import BackupRestorePage from './screens/BackupRestorePage';

// Create Material UI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <Layout>
                <Dashboard />
              </Layout>
            }
          />
          <Route
            path="/generate-qr"
            element={
              <Layout>
                <GenerateQr />
              </Layout>
            }
          />
          <Route
            path="/qr-list"
            element={
              <Layout>
                <QrList />
              </Layout>
            }
          />
          <Route
            path="/admin/levels"
            element={
              <Layout>
                <LevelsAdminPage />
              </Layout>
            }
          />
          <Route
            path="/admin/carousel"
            element={
              <Layout>
                <CarouselAdminPage />
              </Layout>
            }
          />
          <Route
            path="/admin/products"
            element={
              <Layout>
                <ProductsAdminPage />
              </Layout>
            }
          />
          <Route
            path="/admin/home-card"
            element={
              <Layout>
                <HomeCardAdminPage />
              </Layout>
            }
          />
          <Route
            path="/admin/club-images"
            element={
              <Layout>
                <ClubImagesAdminPage />
              </Layout>
            }
          />
          <Route
            path="/admin/menu-images"
            element={
              <Layout>
                <MenuImagesAdminPage />
              </Layout>
            }
          />
          <Route
            path="/reports"
            element={
              <Layout>
                <ReportsPage />
              </Layout>
            }
          />
          <Route
            path="/backup-restore"
            element={
              <Layout>
                <BackupRestorePage />
              </Layout>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;

