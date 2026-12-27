/**
 * Cart.jsx — Shporta anësore me totalin
 * Përgjegjës: Anëtari 4
 *
 * Props:
 *   items    — projektet e zgjedhura
 *   total    — shuma (llogaritet vetëm te App)
 *   onRemove — (id) => void
 *   onSubmit — kalon te verifikimi
 *   locked   — true gjatë verifikimit, që shporta të mos ndryshojë
 */
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const euro = (v) => `${v.toLocaleString('de-DE')} €`;

export default function Cart({ items, total, onRemove, onSubmit, locked }) {
  return (
    <Card component="aside" aria-labelledby="shporta-titulli">
      <CardContent>
        <Typography variant="h2" component="h2" id="shporta-titulli" gutterBottom>
          Shporta jote
        </Typography>
        {items.length ? (
          <List dense disablePadding>
            {items.map((item) => (
              <ListItem
                key={item.id}
                disableGutters
                secondaryAction={
                  !locked && (
                    <Button size="small" color="error" onClick={() => onRemove(item.id)} aria-label={`Hiq ${item.title}`}>
                      Hiq
                    </Button>
                  )
                }
                sx={{ pr: locked ? 0 : 6 }}
              >
                <ListItemText primary={item.title} secondary={euro(item.cost)} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography color="text.secondary">Zgjidh së paku një projekt.</Typography>
        )}
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>Totali</Typography>
          <Typography sx={{ fontWeight: 700 }}>{euro(total)}</Typography>
        </Stack>
        {!locked && (
          <Button variant="contained" size="large" fullWidth disabled={!items.length} onClick={onSubmit}>
            Vazhdo te verifikimi
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
