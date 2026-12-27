/**
 * BudgetBar.jsx — Shiriti i buxhetit me LinearProgress
 * Përgjegjës: Anëtari 4
 *
 * Props: budget — buxheti i lagjes, spent — shuma e zgjedhur
 */
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const euro = (v) => `${v.toLocaleString('de-DE')} €`;

export default function BudgetBar({ budget, spent }) {
  const percent = budget ? Math.min(100, (spent / budget) * 100) : 0;
  const color = spent > budget ? 'error' : percent > 85 ? 'warning' : 'primary';

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={3} useFlexGap flexWrap="wrap" sx={{ mb: 1.5 }}>
          <Typography>
            Buxheti: <strong>{euro(budget)}</strong>
          </Typography>
          <Typography>
            Zgjedhur: <strong>{euro(spent)}</strong>
          </Typography>
          <Typography>
            Mbetur: <strong>{euro(Math.max(0, budget - spent))}</strong>
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={percent} color={color} aria-label="Buxheti i zgjedhur" />
      </CardContent>
    </Card>
  );
}
