import type { ReactNode } from 'react';
import MailOutlined from '@ant-design/icons/MailOutlined';
import PhoneOutlined from '@ant-design/icons/PhoneOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import EnvironmentOutlined from '@ant-design/icons/EnvironmentOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';

import type { TaskType } from 'api/tasks';

type CommunicationTypeIconProps = {
  type?: TaskType | string | null;
  fontSize?: number;
};

export function communicationTypeLabel(type?: string | null): string {
  switch (type) {
    case 'EMAIL':
      return 'E-mail';
    case 'CALL':
      return 'Ligação';
    case 'MEETING':
      return 'Reunião';
    case 'WHATSAPP':
      return 'WhatsApp';
    case 'IN_PERSON_VISIT':
      return 'Visita';
    default:
      return 'Comunicação';
  }
}

export default function CommunicationTypeIcon({ type, fontSize = 18 }: CommunicationTypeIconProps) {
  const icon = (node: ReactNode) => <span style={{ fontSize, display: 'inline-flex' }}>{node}</span>;

  switch (type) {
    case 'EMAIL':
      return icon(<MailOutlined />);
    case 'CALL':
      return icon(<PhoneOutlined />);
    case 'MEETING':
      return icon(<TeamOutlined />);
    case 'WHATSAPP':
      return icon(<MessageOutlined />);
    case 'IN_PERSON_VISIT':
      return icon(<EnvironmentOutlined />);
    default:
      return icon(<CalendarOutlined />);
  }
}
