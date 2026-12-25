/**
 * ProjectCard.jsx — Karta e një projekti me Checkbox
 * Përgjegjës: Anëtari 3
 *
 * Props:
 *   project  — { id, title, description, categoryLabel, cost }
 *   selected — a është në shportë
 *   disabled — kostoja e kalon buxhetin që ka mbetur (llogaritet te ProjectList)
 *   onToggle — (id) => void
 */
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

const euro = (v) => `${v.toLocaleString('de-DE')} €`;

export default function ProjectCard({ project, selected, disabled, onToggle }) {
  return (
    <Card
      component="article"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: selected ? 'primary.light' : 'background.paper',
        opacity: disabled ? 0.6 : 1,
        transition: 'border-color .2s, background-color .2s, transform .2s',
        '&:hover': disabled ? {} : { transform: 'translateY(-2px)' }
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Chip label={project.categoryLabel} size="small" sx={{ mb: 1 }} />
        <Typography variant="h3" component="h3" gutterBottom>
          {project.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {project.description}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
        <Typography sx={{ fontWeight: 700 }}>{euro(project.cost)}</Typography>
        <FormControlLabel
          control={<Checkbox checked={selected} disabled={disabled} onChange={() => onToggle(project.id)} />}
          label={selected ? 'Zgjedhur' : disabled ? 'S’nxë në buxhet' : 'Zgjidh'}
          sx={{ mr: 0 }}
        />
      </CardActions>
    </Card>
  );
}
