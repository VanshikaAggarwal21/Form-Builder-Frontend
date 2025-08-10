import './App.css';
import { Container, CssBaseline, AppBar, Toolbar, Typography, Box, Button } from '@mui/material';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { getLastActiveFormId } from './utils/lastActiveForm';
import { useEffect } from 'react';
import CreatePage from './pages/CreatePage';
import PreviewPage from './pages/PreviewPage';
import MyFormsPage from './pages/MyFormsPage';

function App() {
  const navigate = useNavigate();
  useEffect(() => {
    // If user hits bare /preview, try to route to last active form id
    if (location.pathname === '/preview') {
      const lastId = getLastActiveFormId();
      if (lastId) navigate(`/preview/${lastId}`, { replace: true });
    }
  }, [navigate]);
  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Form Builder
          </Typography>
          <Button color="inherit" component={Link} to="/create">Create</Button>
          <Button color="inherit" component={Link} to="/preview">Preview</Button>
          <Button color="inherit" component={Link} to="/myforms">My Forms</Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        <Box sx={{ mt: 3 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/create" replace />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="/preview" element={<PreviewPage />} />
            <Route path="/preview/:formId" element={<PreviewPage />} />
            <Route path="/myforms" element={<MyFormsPage />} />
          </Routes>
        </Box>
      </Container>
    </>
  );
}

export default App;
