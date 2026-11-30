import { z } from 'zod';

export const speechEventSchema = z.enum([
  'apologetics',
  'extemporaneous',
  'impromptu',
  'biblical-thematic',
  'duo',
  'open',
  'after-dinner',
  'digital',
  'informative',
  'persuasive',
]);
export type SpeechEvent = z.infer<typeof speechEventSchema>;

// NCFCA 2026–27: https://ncfca.org/resources/ballots-samples-all-events/
export const SPEECH_EVENTS: Record<
  SpeechEvent,
  { label: string; category: string; rubric: string; content: string; impact: string }
> = {
  apologetics: {
    label: 'Apologetics',
    category: 'Limited Preparation',
    rubric: 'Apologetics',
    content:
      'Evaluate the defense of the drawn topic, with reasoning, Scripture, and credible examples.',
    impact:
      'Consider how sincere conviction and reasoning establish credibility and connect with listeners.',
  },
  extemporaneous: {
    label: 'Extemporaneous',
    category: 'Limited Preparation',
    rubric: 'Extemporaneous-',
    content:
      'Evaluate the answer to the drawn question, supported by verifiable current events and credible sources.',
    impact:
      'Consider whether the analysis makes the topic relevant and builds audience understanding and trust.',
  },
  impromptu: {
    label: 'Impromptu',
    category: 'Limited Preparation',
    rubric: 'Impromptu-',
    content:
      'Evaluate development of the drawn topic using reasoning, personal stories, examples, or credible sources.',
    impact:
      'Consider whether the message and conviction establish credibility and connect with listeners.',
  },
  'biblical-thematic': {
    label: 'Biblical Thematic',
    category: 'Interpretation',
    rubric: 'Biblical-Thematic-',
    content:
      'Evaluate how Scripture and literary selections develop the biblical theme. Consider context and any visual aids.',
    impact:
      'Consider the intellectual and emotional response, audience connection, and credibility of the performance.',
  },
  duo: {
    label: 'Duo Interpretation',
    category: 'Interpretation',
    rubric: 'Duo-Interpretation',
    content:
      'Evaluate the literary quality and storytelling, with enough context to understand the action.',
    impact:
      'Consider how the performance engages thought and emotion and connects with the audience.',
  },
  open: {
    label: 'Open Interpretation',
    category: 'Interpretation',
    rubric: 'Open-Interpretation-',
    content:
      'Evaluate the literary quality and storytelling, with enough context to understand the action.',
    impact:
      'Consider how the performance engages thought and emotion and connects with the audience.',
  },
  'after-dinner': {
    label: 'After Dinner Speaking',
    category: 'Platform',
    rubric: 'After-Dinner-Speaking-',
    content: 'Evaluate the theme, creative ideas, reasoning, and supporting examples.',
    impact:
      'Consider how humor engages listeners and supports an uplifting, thoughtfully reasoned message.',
  },
  digital: {
    label: 'Digital Presentation',
    category: 'Platform',
    rubric: 'Digital-Presentation',
    content:
      'Evaluate the thesis, depth of support, and how well slides integrate with and strengthen the spoken message.',
    impact:
      'Consider how effectively the spoken and visual presentation informs or persuades the audience.',
  },
  informative: {
    label: 'Informative',
    category: 'Platform',
    rubric: 'Informative-',
    content:
      'Evaluate the significance of the topic, clarity of analysis, creative ideas, and depth of supporting examples.',
    impact:
      'Consider what listeners learn and how delivery, relevance, reasoning, and conviction make it memorable.',
  },
  persuasive: {
    label: 'Persuasive',
    category: 'Platform',
    rubric: 'Persuasive',
    content:
      'Evaluate the point of view, reasoning, depth of support, and thoughtful use of language.',
    impact:
      'Consider how effectively the speech moves listeners toward a change in thinking or action.',
  },
};

export const SPEECH_GROUPS = ['Limited Preparation', 'Interpretation', 'Platform'];
export const SPEECH_SCALE = ['Beginning', 'Developing', 'Capable', 'Proficient', 'Excellent'];
const speechScoresSchema = z.object({
  content: z.number().int().min(0).max(5),
  organization: z.number().int().min(0).max(5),
  vocal: z.number().int().min(0).max(5),
  physical: z.number().int().min(0).max(5),
  characterization: z.number().int().min(0).max(5),
  blocking: z.number().int().min(0).max(5),
  impact: z.number().int().min(0).max(5),
});
export type SpeechScoreKey = keyof z.infer<typeof speechScoresSchema>;

export function speechCriteria(
  event: SpeechEvent,
): { key: SpeechScoreKey; label: string; guidance: string }[] {
  const info = SPEECH_EVENTS[event];
  const interpretation = info.category === 'Interpretation';
  return [
    { key: 'content', label: 'Content', guidance: info.content },
    {
      key: 'organization',
      label: 'Organization & Citations',
      guidance: interpretation
        ? event === 'biblical-thematic'
          ? 'Consider how the selections build the theme, with clear Scripture citations and distinct commentary and performance sections.'
          : 'Consider the storyline, theme, introduction, and conclusion. Listen for the author and title of the literary selection.'
        : `Consider the introduction, balanced points, transitions, conclusion, and clear attribution of supporting material.${event === 'digital' ? ' Include the clarity and readability of Works Cited slides.' : ''}`,
    },
    ...(interpretation
      ? ([
          {
            key: 'characterization',
            label: 'Characterization',
            guidance:
              'Consider distinct, believable characters through voice, posture, expression, and clear character changes.',
          },
          {
            key: 'blocking',
            label: 'Blocking',
            guidance: `Consider how purposeful positions, movement, and scene changes create an imagined setting.${event === 'duo' ? ' Consider how the partnership adds depth and interest.' : event === 'biblical-thematic' ? ' Consider integration of visual aids, if used.' : ''}`,
          },
        ] satisfies { key: SpeechScoreKey; label: string; guidance: string }[])
      : ([
          {
            key: 'vocal',
            label: 'Vocal Delivery',
            guidance:
              'Consider clarity, pronunciation, pace, volume, pitch, expression, and whether the voice strengthens the message.',
          },
          {
            key: 'physical',
            label: 'Physical Delivery',
            guidance: `Consider confidence, posture, purposeful gestures, facial expression, movement, and audience eye contact.${event === 'digital' ? ' Include smooth management of equipment.' : ''}`,
          },
        ] satisfies { key: SpeechScoreKey; label: string; guidance: string }[])),
    { key: 'impact', label: 'Impact', guidance: info.impact },
  ];
}

export function speechRubricUrl(event: SpeechEvent): string {
  return `https://ncfca.org/wp-content/uploads/Ballot-Sample_Rubric-_-${SPEECH_EVENTS[event].rubric}.pdf`;
}

export const speechDraftSchema = z.object({
  event: z.union([z.literal(''), speechEventSchema]),
  speakers: z.array(z.string()).max(2),
  title: z.string().max(500),
  date: z.string(),
  duration: z.string().max(8),
  timer_issue: z.boolean(),
  script_used: z.boolean(),
  rank: z.number().int().min(0).max(8),
  notes: z.string().max(10000),
  ...speechScoresSchema.shape,
});
export type SpeechDraft = z.infer<typeof speechDraftSchema>;

export function emptySpeechDraft(date: string): SpeechDraft {
  return {
    event: '',
    speakers: [],
    title: '',
    date,
    duration: '',
    timer_issue: false,
    script_used: false,
    rank: 0,
    notes: '',
    content: 0,
    organization: 0,
    vocal: 0,
    physical: 0,
    characterization: 0,
    blocking: 0,
    impact: 0,
  };
}

export function speechSubmissionError(draft: SpeechDraft): string | null {
  if (!draft.event) return 'Choose a speech event.';
  const expected = draft.event === 'duo' ? 2 : 1;
  if (
    draft.speakers.filter(Boolean).length !== expected ||
    new Set(draft.speakers).size !== expected
  )
    return `Choose ${expected === 2 ? 'two different students' : 'a student'}.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) return 'Enter the speech date.';
  if (!/^\d{1,3}:[0-5]\d$/.test(draft.duration))
    return 'Enter the speech time as minutes:seconds (for example, 6:30).';
  if (!draft.notes.trim()) return 'Add encouraging, constructive feedback for the student.';
  if (speechCriteria(draft.event).some(({ key }) => draft[key] < 1))
    return 'Score all five criteria before submitting.';
  return null;
}
