/**
 * Verification.jsx — Verifikimi me numër personal dhe kod SMS (i simuluar)
 * Përgjegjës: Anëtari 5
 *
 * Props:
 *   neighborhoodId — lagja, sepse një person voton një herë në një lagje
 *   onVerified     — (identityHash) => void, kur kodi është i saktë dhe personi s'ka votuar
 *   onCancel       — kthehet te zgjedhja e projekteve
 * State: fushat, gabimet, kodi i dërguar dhe skadimi i tij, Snackbar-i me SMS-in.
 */
import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { sha256, verificationCode, isPersonalNumber, isPhone } from '../siguria';
import { hasVoted } from '../ki';

const FIVE_MINUTES = 5 * 60 * 1000;

export default function Verification({ neighborhoodId, onVerified, onCancel }) {
  const [personalNo, setPersonalNo] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(null); // { code, expires }
  const [sending, setSending] = useState(false);
  const [sms, setSms] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const checkPerson = () => {
    const e = {};
    if (!isPersonalNumber(personalNo)) e.personalNo = 'Numri personal ka 10 shifra.';
    if (!isPhone(phone)) e.phone = 'Shkruaj numrin si +383 4x xxx xxx.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const sendCode = () => {
    if (!checkPerson()) return;
    setSending(true);
    // SMS-i simulohet: kodi del në Snackbar pas 1,5 sekondash.
    setTimeout(() => {
      setSent({ code: verificationCode(), expires: Date.now() + FIVE_MINUTES });
      setSending(false);
      setSms(true);
    }, 1500);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!checkPerson()) return;
    if (!sent) return setErrors({ code: 'Kërko së pari kodin me SMS.' });
    if (!/^\d{6}$/.test(code.trim())) return setErrors({ code: 'Kodi i verifikimit ka 6 shifra.' });
    if (Date.now() > sent.expires) return setErrors({ code: 'Kodi ka skaduar. Kërko një kod të ri.' });
    if (code.trim() !== sent.code) return setErrors({ code: 'Kodi nuk është i saktë.' });

    setBusy(true);
    const identityHash = await sha256(`${personalNo.trim()}:${neighborhoodId}`);
    if (hasVoted(identityHash)) {
      setBusy(false);
      return setErrors({ personalNo: 'Me këtë numër personal është votuar tashmë në këtë lagje.' });
    }
    await onVerified(identityHash);
    setBusy(false);
  };

  return (
    <Card component="form" onSubmit={submit} noValidate aria-labelledby="verifikimi-titulli">
      <CardContent>
        <Typography variant="h3" component="h2" id="verifikimi-titulli" gutterBottom>
          Verifikimi
        </Typography>
        <Stack spacing={2}>
          <TextField
            label="Numri personal"
            value={personalNo}
            onChange={(e) => setPersonalNo(e.target.value.replace(/\D/g, '').slice(0, 10))}
            error={Boolean(errors.personalNo)}
            helperText={errors.personalNo || 'Nuk ruhet: ruhet vetëm hash-i i tij.'}
            slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'off' } }}
            required
          />
          <TextField
            label="Telefoni"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={Boolean(errors.phone)}
            helperText={errors.phone || ' '}
            placeholder="+383 44 123 456"
            slotProps={{ htmlInput: { inputMode: 'tel', autoComplete: 'off' } }}
            required
          />
          <Button variant="outlined" onClick={sendCode} disabled={sending}>
            {sending ? 'Po dërgohet…' : sent ? 'Dërgo kodin sërish' : 'Dërgo kodin me SMS'}
          </Button>
          <TextField
            label="Kodi i verifikimit"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            error={Boolean(errors.code)}
            helperText={errors.code || (sent ? 'Kodi skadon pas 5 minutash.' : ' ')}
            disabled={!sent}
            slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code' } }}
          />
          <Stack direction="row" spacing={1}>
            <Button onClick={onCancel} disabled={busy}>
              Kthehu
            </Button>
            <Button type="submit" variant="contained" size="large" fullWidth disabled={!sent || busy}>
              Voto
            </Button>
          </Stack>
        </Stack>
      </CardContent>

      <Snackbar open={sms} onClose={() => setSms(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setSms(false)} sx={{ fontSize: '1rem' }}>
          SMS nga Komuna Ime (simulim): kodi yt është <strong>{sent?.code}</strong>
        </Alert>
      </Snackbar>
    </Card>
  );
}
