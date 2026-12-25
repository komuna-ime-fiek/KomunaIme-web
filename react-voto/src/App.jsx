/**
 * App.jsx — Prindi i të gjithë komponentëve të faqes Voto
 * Përgjegjës: Anëtari 4
 *
 * State: lagja, selectedIds (shporta), step ("zgjedhja" | "verifikimi"), receipt (dëftesa).
 * Totali (spent) është vlerë e derivuar: llogaritet këtu dhe u kalohet të tjerëve me props.
 */
import { useEffect, useMemo, useState } from 'react';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import BudgetBar from './components/BudgetBar';
import ProjectList from './components/ProjectList';
import Cart from './components/Cart';
import Verification from './components/Verification';
import ReceiptDialog from './components/ReceiptDialog';
import { loadNeighborhoods, loadProjects, countVoters, saveVote, isShared, onExternalChange } from './ki';
import { sha256, receiptCode } from './siguria';

const NEIGHBORHOODS = loadNeighborhoods();
const startId = () => {
  const fromUrl = new URLSearchParams(window.location.search).get('lagja');
  return NEIGHBORHOODS.some((n) => n.id === fromUrl) ? fromUrl : 'qendra';
};

export default function App() {
  const [neighborhoodId, setNeighborhoodId] = useState(startId);
  const [selectedIds, setSelectedIds] = useState([]);
  const [step, setStep] = useState('zgjedhja');
  const [receipt, setReceipt] = useState(null);
  const [version, setVersion] = useState(0); // rritet kur faqja kryesore ndryshon të dhënat

  useEffect(() => onExternalChange(() => setVersion((v) => v + 1)), []);

  const neighborhood = NEIGHBORHOODS.find((n) => n.id === neighborhoodId);
  const projects = useMemo(() => loadProjects(neighborhoodId), [neighborhoodId, version]);
  const voters = useMemo(() => countVoters(neighborhoodId), [neighborhoodId, version, receipt]);

  const items = projects.filter((p) => selectedIds.includes(p.id));
  const spent = items.reduce((sum, p) => sum + p.cost, 0);

  const toggle = (id) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const changeNeighborhood = (id) => {
    setNeighborhoodId(id);
    setSelectedIds([]);
    setStep('zgjedhja');
    window.history.replaceState(null, '', `?lagja=${id}`);
  };

  const vote = async (identityHash) => {
    const code = receiptCode();
    const receiptHash = await sha256(code);
    saveVote({ neighborhoodId, projectIds: items.map((p) => p.id), total: spent, identityHash, receiptHash });
    setReceipt({ code, hash: receiptHash, items, total: spent, neighborhood: neighborhood.name, neighborhoodId });
  };

  const closeReceipt = () => {
    setReceipt(null);
    setSelectedIds([]);
    setStep('zgjedhja');
  };

  return (
    <>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 700 }}>
          Zëri i Lagjes
        </Typography>
        <Typography variant="h1" component="h1">
          Voto për lagjen tënde
        </Typography>
        <Typography color="text.secondary">
          Ke {neighborhood.budget.toLocaleString('de-DE')} € virtualë për lagjen {neighborhood.name}. Zgjidh projektet që do t’i
          financoje, pa e tejkaluar buxhetin.
        </Typography>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap flexWrap="wrap" alignItems={{ sm: 'center' }} sx={{ mb: 3 }}>
        <TextField
          select
          label="Lagja"
          value={neighborhoodId}
          onChange={(e) => changeNeighborhood(e.target.value)}
          sx={{ minWidth: 240 }}
          disabled={step === 'verifikimi'}
        >
          {NEIGHBORHOODS.map((n) => (
            <MenuItem key={n.id} value={n.id}>
              {n.name}
            </MenuItem>
          ))}
        </TextField>
        <Typography color="text.secondary">
          {projects.length} projekte · kanë votuar <strong>{voters}</strong> qytetarë
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          sx={{ maxWidth: '100%' }}
          label={isShared() ? 'Të dhënat: të përbashkëta me faqen kryesore' : 'Të dhënat: projects.json'}
        />
      </Stack>

      <BudgetBar budget={neighborhood.budget} spent={spent} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <ProjectList
            projects={projects}
            selectedIds={selectedIds}
            remaining={neighborhood.budget - spent}
            onToggle={step === 'zgjedhja' ? toggle : () => {}}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
            <Stack spacing={2}>
              <Cart
                items={items}
                total={spent}
                onRemove={toggle}
                onSubmit={() => setStep('verifikimi')}
                locked={step === 'verifikimi'}
              />
              {step === 'verifikimi' && (
                <Verification neighborhoodId={neighborhoodId} onVerified={vote} onCancel={() => setStep('zgjedhja')} />
              )}
            </Stack>
          </Box>
        </Grid>
      </Grid>

      <ReceiptDialog open={Boolean(receipt)} code={receipt?.code} details={receipt} onClose={closeReceipt} />
    </>
  );
}
