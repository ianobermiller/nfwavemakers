import { z } from 'zod';
import { pb, collections } from './pocketbase.ts';
import { speechDraftSchema, speechSubmissionError, type SpeechDraft } from '../lib/speech.ts';

const speechBallotSchema = speechDraftSchema.extend({
  id: z.string(),
  judge: z.string(),
  submitted_at: z.string(),
  expand: z
    .object({
      speakers: z
        .array(
          z
            .object({
              id: z.string(),
              name: z.string(),
              avatar: z.string().optional(),
            })
            .transform((speaker) => ({
              ...speaker,
              avatarUrl: speaker.avatar
                ? pb.files.getURL(
                    { id: speaker.id, collectionName: collections.users },
                    speaker.avatar,
                    { thumb: '100x100' },
                  )
                : null,
            })),
        )
        .optional(),
      judge: z.object({ name: z.string() }).optional(),
    })
    .optional(),
});
export type SpeechBallot = z.infer<typeof speechBallotSchema>;

export async function listSpeechBallots(judgeId?: string): Promise<SpeechBallot[]> {
  return z.array(speechBallotSchema).parse(
    await pb.collection(collections.speeches).getFullList({
      sort: '-date,-id',
      expand: 'speakers,judge',
      filter: judgeId ? pb.filter('judge = {:judgeId}', { judgeId }) : '',
    }),
  );
}

export async function getSpeechBallot(id: string): Promise<SpeechBallot> {
  return speechBallotSchema.parse(
    await pb.collection(collections.speeches).getOne(id, { expand: 'speakers,judge' }),
  );
}

export async function saveSpeechBallot({
  id,
  judgeId,
  draft,
  submit,
}: {
  id: string;
  judgeId: string;
  draft: SpeechDraft;
  submit: boolean;
}): Promise<void> {
  const parsed = speechDraftSchema.parse(draft);
  const error = submit ? speechSubmissionError(parsed) : null;
  if (error) throw new Error(error);
  const data = {
    ...parsed,
    speakers: parsed.speakers.filter(Boolean),
    judge: judgeId,
    submitted_at: submit ? new Date().toISOString() : '',
  };
  const exists = await pb
    .collection(collections.speeches)
    .getOne(id, { fields: 'id' })
    .then(() => true)
    .catch((error: unknown) => {
      if (error && typeof error === 'object' && 'status' in error && error.status === 404)
        return false;
      throw error;
    });
  if (exists) await pb.collection(collections.speeches).update(id, data);
  else await pb.collection(collections.speeches).create({ id, ...data });
}
