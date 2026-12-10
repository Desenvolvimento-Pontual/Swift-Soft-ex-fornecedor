import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import RocketOutlined from '@ant-design/icons/RocketOutlined';

import { type NextBestAction, severityToColor } from 'api/salesProactive';

type Props = {
  action: NextBestAction | null | undefined;
  onOpenNegotiation?: (negotiationId: string) => void;
  onOpenTask?: (taskId: string) => void;
  onRegisterCommunication?: () => void;
};

export default function NextBestActionCard({ action, onOpenNegotiation, onOpenTask, onRegisterCommunication }: Props) {
  if (!action) return null;

  const severity = severityToColor(action.priority);
  const actionButton = (() => {
    if (action.ref?.type === 'negotiation' && onOpenNegotiation) {
      return (
        <Button size="small" onClick={() => onOpenNegotiation(action.ref!.id)}>
          Abrir negociação
        </Button>
      );
    }
    if (action.ref?.type === 'task' && onOpenTask) {
      return (
        <Button size="small" onClick={() => onOpenTask(action.ref!.id)}>
          Abrir tarefa
        </Button>
      );
    }
    if (
      onRegisterCommunication &&
      (action.action.toLowerCase().includes('ligar') || action.action.toLowerCase().includes('agendar'))
    ) {
      return (
        <Button size="small" onClick={onRegisterCommunication}>
          Registrar
        </Button>
      );
    }
    return null;
  })();

  return (
    <Alert severity={severity} icon={<RocketOutlined />} action={actionButton} sx={{ mb: 2 }}>
      <AlertTitle>
        <strong>{action.action}</strong>
      </AlertTitle>
      <Typography variant="body2">{action.headline}</Typography>
      {action.reasons.length > 0 && (
        <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2 }}>
          {action.reasons.map((reason, i) => (
            <Typography component="li" variant="caption" key={`${reason}-${i}`}>
              {reason}
            </Typography>
          ))}
        </Box>
      )}
    </Alert>
  );
}
