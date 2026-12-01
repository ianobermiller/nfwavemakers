import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallots } from '../../hooks/data.ts';
import { SPEECH_EVENTS } from '../../lib/speech.ts';
import type { Role } from '../../types.ts';
import { Card } from '../ui/Card.tsx';
import { BallotCardDetails, BallotStatus, SpeakerAvatars } from '../BallotCardDetails.tsx';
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
          className="flex w-full px-5 py-4"
          onClick={() => navigate(`speech/${ballot.id}`)}
        >
          <BallotCardDetails
            date={ballot.date || 'No date'}
            event={ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Event not selected'}
            badge={<BallotStatus submitted={Boolean(ballot.submitted_at)} />}
            participants={
              <>
                <SpeakerAvatars members={ballot.expand?.speakers ?? []} />
                <span className="min-w-0 break-words">
                  {ballot.expand?.speakers?.map((speaker) => speaker.name).join(' & ') ||
                    'Student not selected'}
                </span>
              </>
            }
            title={ballot.title || 'Untitled speech'}
            judgeNames={[ballot.expand?.judge?.name ?? '—']}
          />
        </Card>
      ))}
    </section>
  );
}
