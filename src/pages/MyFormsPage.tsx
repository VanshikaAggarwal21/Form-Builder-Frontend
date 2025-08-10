import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { Box, Button, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import { deleteSavedForm } from '../store/savedFormsSlice';
import { setLastActiveFormId } from '../utils/lastActiveForm';
import { Link } from 'react-router-dom';

export default function MyFormsPage() {
  const dispatch = useDispatch();
  const forms = useSelector((s: RootState) => s.savedForms.forms);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>My Forms</Typography>
      <List>
        {forms.map(f => (
          <ListItem key={f.id} secondaryAction={
            <Stack direction="row" spacing={1}>
              <Button component={Link} to={`/preview/${f.id}`} variant="outlined" onClick={() => setLastActiveFormId(f.id)}>Open</Button>
              <Button color="error" onClick={() => dispatch(deleteSavedForm(f.id))}>Delete</Button>
            </Stack>
          }>
            <ListItemText
              primary={f.name}
              secondary={new Date(f.createdAt).toLocaleString()}
            />
          </ListItem>
        ))}
        {forms.length === 0 && (
          <Typography variant="body2">No saved forms yet.</Typography>
        )}
      </List>
    </Box>
  );
}
