import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallots } from '../../hooks/data.ts';
import { SPEECH_EVENTS } from '../../lib/speech.ts';
import type { Role } from '../../types.ts';
import { Card } from '../ui/Card.tsx';
import { Button } from '../ui/Button.tsx';
import { Heading } from '../ui/Heading.tsx';
import { Muted } from '../ui/Muted.tsx';

export function SpeechBallots({
  role,
  judgeId,
}: {
  role: Role;
  judgeId?: string | undefined;
}): React.JSX.Element {
  const live = useSpeechBallots(judgeId);
  const ballots = live.read();
  return (
    <section aria-label="Speech Ballots" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading>Speech Ballots</Heading>
        <Button size="md" onClick={() => navigate('speech/new')}>
          Judge a speech
        </Button>
      </div>
      {ballots.length === 0 && (
        <Muted>
          {role === 'student'
            ? 'Give a peer feedback with a speech ballot. Ballots you write and feedback you receive will appear here.'
            : 'Open a blank speech ballot for any speech. No admin setup needed.'}
        </Muted>
      )}
      {ballots.map((ballot) => (
        <Card
          key={ballot.id}
          as="button"
          interactive
          padding="sm"
          className="flex flex-col gap-1"
          onClick={() => navigate(`speech/${ballot.id}`)}
        >
          <Heading as="span" variant="name">
            {ballot.title || (ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Untitled speech')}
          </Heading>
          <Muted as="span" size="xs">
            {ballot.date || 'No date'} ·{' '}
            {ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Event not selected'} ·{' '}
            {ballot.submitted_at ? 'Submitted' : 'Draft'}
          </Muted>
          <Muted as="span" size="xs">
            {ballot.expand?.speakers?.map((s) => s.name).join(' & ') || 'Student not selected'} ·
            Judge: {ballot.expand?.judge?.name ?? '—'}
          </Muted>
        </Card>
      ))}
    </section>
  );
}
