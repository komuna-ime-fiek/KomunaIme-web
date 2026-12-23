/**
 * ReceiptDialog.jsx — Dialogu me kodin e dëftesës
 * Përgjegjës: Anëtari 5
 *
 * Props:
 *   open    — a shfaqet dialogu
 *   code    — kodi i dëftesës, p.sh. "K7PM-3XQ9"
 *   details — { hash, items, total, neighborhood } për përmbledhjen
 *   onClose — mbyll dialogun dhe pastron shportën
 */
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const euro = (v) => `${v.toLocaleString('de-DE')} €`;

export default function ReceiptDialog({ open, code, details, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="defteza-titulli">
      <DialogTitle id="defteza-titulli">Dëftesa e votës</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Ruaje kodin. Me të e gjen votën tënde në listën publike te faqja Rezultatet.
        </Typography>
        <Box sx={{ my: 2, p: 2, borderRadius: 1, bgcolor: 'primary.light', textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Kodi i dëftesës
          </Typography>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '2rem', fontWeight: 700, letterSpacing: '0.1em', color: 'primary.main' }}>
            {code}
          </Typography>
        </Box>
        {details && (
          <>
            <Typography variant="body2">
              Lagja: <strong>{details.neighborhood}</strong> · Totali: <strong>{euro(details.total)}</strong>
            </Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
              Gjurma publike: <code>{details.hash?.slice(0, 12)}</code>
            </Typography>
            <List dense>
              {details.items.map((item) => (
                <ListItem key={item.id} disableGutters>
                  <ListItemText primary={item.title} secondary={euro(item.cost)} />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button href={`../../rezultatet.html?lagja=${details?.neighborhoodId || ''}`} target="_blank">
          Shiko rezultatet
        </Button>
        <Button variant="contained" onClick={onClose} autoFocus>
          Mbyll
        </Button>
      </DialogActions>
    </Dialog>
  );
}
