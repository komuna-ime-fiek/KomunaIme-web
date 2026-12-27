/**
 * ProjectList.jsx — Lista e projekteve me filtër sipas kategorisë
 * Përgjegjës: Anëtari 3
 *
 * Props:
 *   projects    — projektet e lagjes
 *   selectedIds — id-të në shportë
 *   remaining   — buxheti që ka mbetur
 *   onToggle    — (id) => void
 * State: filter — kategoria e zgjedhur ("" = të gjitha)
 */
import { useState } from 'react';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import ProjectCard from './ProjectCard';

export default function ProjectList({ projects, selectedIds, remaining, onToggle }) {
  const [filter, setFilter] = useState('');

  const categories = [...new Map(projects.map((p) => [p.category, p.categoryLabel])).entries()];
  const visible = filter ? projects.filter((p) => p.category === filter) : projects;

  return (
    <section aria-labelledby="projektet-titulli">
      <Typography variant="h2" component="h2" id="projektet-titulli" gutterBottom>
        Projektet në votim
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2 }} role="group" aria-label="Filtro sipas kategorisë">
        <Chip label="Të gjitha" color={filter === '' ? 'primary' : 'default'} onClick={() => setFilter('')} aria-pressed={filter === ''} />
        {categories.map(([id, label]) => (
          <Chip key={id} label={label} color={filter === id ? 'primary' : 'default'} onClick={() => setFilter(id)} aria-pressed={filter === id} />
        ))}
      </Stack>

      {visible.length ? (
        <Grid container spacing={2}>
          {visible.map((project) => {
            const selected = selectedIds.includes(project.id);
            return (
              <Grid key={project.id} size={{ xs: 12, sm: 6 }}>
                <ProjectCard
                  project={project}
                  selected={selected}
                  disabled={!selected && project.cost > remaining}
                  onToggle={onToggle}
                />
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <Typography color="text.secondary">Nuk ka projekte në votim në këtë lagje.</Typography>
      )}
    </section>
  );
}
