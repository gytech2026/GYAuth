import type { TranslationKey } from '../i18n';
import { useDemo } from '../state/DemoContext';
import type { RequestStatus } from '../types';
import { Icon } from './Icons';

const labels: Record<RequestStatus, TranslationKey> = {
  pending: 'requests.awaiting',
  approved: 'requests.approved',
  denied: 'requests.denied',
  expired: 'requests.expired',
};

const icons = {
  pending: 'clock', approved: 'check-circle', denied: 'x-circle', expired: 'hourglass',
} as const;

export function StatusBadge({ status, short = false }: { status: RequestStatus; short?: boolean }) {
  const { t } = useDemo();
  const label = short && status === 'pending'
    ? t(status === 'pending' ? 'requests.pendingTab' : labels[status])
    : t(labels[status]);
  return (
    <span className={`status-badge status-${status}`}>
      <Icon name={icons[status]} size={14} />
      {label}
    </span>
  );
}
