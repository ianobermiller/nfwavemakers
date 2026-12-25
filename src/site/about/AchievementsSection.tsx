import { AboutHeading, AboutParagraph } from './AboutTypography.tsx';

export function AchievementsSection(): React.JSX.Element {
  return (
    <section className="group/about bg-slate-100 px-5 py-16 dark:bg-slate-900" id="achievements">
      <div className="mx-auto max-w-5xl">
        <AboutHeading>2025–26 Season Achievements</AboutHeading>
        <AboutParagraph>
          Six Wavemakers qualified for the NCFCA National Championship — Daniel, Zoe, Camille,
          Cates, Trinity, and Madison. Here's what they accomplished on the national stage.
        </AboutParagraph>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
            <div className="font-bold text-nf-blue dark:text-white">Team Policy Debate</div>
            <div className="mt-3 flex gap-2">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600 dark:bg-slate-600 dark:text-sky-100">
                2nd
              </span>
            </div>
            <div className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              2nd place in the nation at the NCFCA National Championship.
            </div>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
            <div className="font-bold text-nf-blue dark:text-white">Extemporaneous Speaking</div>
            <div className="mt-3 flex gap-2">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                3rd
              </span>
            </div>
            <div className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              3rd place nationally in Extemporaneous Speaking.
            </div>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
            <div className="font-bold text-nf-blue dark:text-white">Informative Speaking</div>
            <div className="mt-3 flex gap-2">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-200">
                7th
              </span>
            </div>
            <div className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              7th place nationally in Informative Speaking.
            </div>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
            <div className="font-bold text-nf-blue dark:text-white">
              Apologetics &amp; TP Speaker
            </div>
            <div className="mt-3 flex gap-2">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-200">
                9th
              </span>
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-200">
                14th
              </span>
            </div>
            <div className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              9th in Apologetics and 14th in Team Policy individual speaker rankings.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
