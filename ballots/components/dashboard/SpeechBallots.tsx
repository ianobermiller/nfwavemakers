import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallots } from '../../hooks/data.ts';
import { SPEECH_EVENTS } from '../../lib/speech.ts';
import type { Role } from '../../types.ts';
import { ListTable } from '../ui/ListTable.tsx';
import { JudgeSubmission } from '../JudgeSubmission.tsx';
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
      {ballots.length > 0 && (
        <ListTable
          label="Speech ballots"
          columns={[
            { label: 'Speech / Speaker' },
            { label: 'Date / Judge', className: 'hidden sm:table-cell' },
          ]}
        >
          {ballots.map((ballot) => (
            <tr key={ballot.id}>
              <td>
                <button
                  className="min-h-11 w-full text-left"
                  onClick={() => navigate(`speech/${ballot.id}`)}
                >
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Event not selected'}
                  </span>
                  <span className="block font-semibold">{ballot.title || 'Untitled speech'}</span>
                  <span className="block text-xs">
                    {ballot.expand?.speakers?.map((speaker) => speaker.name).join(' & ') ||
                      'Student not selected'}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                    {ballot.date || 'No date'} · Judge:{' '}
                    <JudgeSubmission
                      name={ballot.expand?.judge?.name ?? '—'}
                      submitted={Boolean(ballot.submitted_at)}
                    />
                  </span>
                </button>
              </td>
              <td className="hidden text-xs sm:table-cell">
                <span className="block">{ballot.date || 'No date'}</span>
                <span className="text-slate-500 dark:text-slate-400">
                  <JudgeSubmission
                    name={ballot.expand?.judge?.name ?? '—'}
                    submitted={Boolean(ballot.submitted_at)}
                  />
                </span>
              </td>
            </tr>
          ))}
        </ListTable>
      )}
    </section>
  );
}
