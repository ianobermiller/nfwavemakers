#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

// Alternate complete commands so changing machine load affects both revisions.
// Usage: node scripts/benchmark-e2e.mjs [--runs=5] [--workers=8,12,16] [--cold-cache] [--output=/tmp/results] dir [dir]
const args = process.argv.slice(2);
const runs = Number(args.find((arg) => arg.startsWith('--runs='))?.slice(7) ?? 5);
const output = resolve(
  args.find((arg) => arg.startsWith('--output='))?.slice(9) ??
    join(tmpdir(), `nfw-e2e-benchmark-${Date.now()}`),
);
const directories = args.filter((arg) => !arg.startsWith('--')).map(resolveDirectory);
function resolveDirectory(directory) {
  return resolve(directory);
}
if (!Number.isInteger(runs) || runs < 1 || directories.length < 1 || directories.length > 2) {
  throw new Error('Usage: node scripts/benchmark-e2e.mjs [--runs=5] [--output=path] dir [dir]');
}
mkdirSync(output, { recursive: true });
const workerCounts = args
  .find((arg) => arg.startsWith('--workers='))
  ?.slice(10)
  .split(',')
  .map(Number) ?? [undefined];
if (
  workerCounts.some(
    (workers) => workers !== undefined && (!Number.isInteger(workers) || workers < 1),
  )
)
  throw new Error('Workers must be positive integers');
const variants = workerCounts.flatMap((workers) =>
  directories.map((directory) => ({ directory, workers })),
);
const results = [];
let coverage;
function tests(suite, parents = []) {
  const titles = suite.title && suite.title !== suite.file ? [...parents, suite.title] : parents;
  return [
    ...(suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((test) => ({
        key: `${spec.file}: ${[...titles, spec.title].join(' > ')} (${test.projectName})`,
        expectedStatus: test.expectedStatus,
        status: test.status,
        attempts: test.results.map((result) => result.status),
        skipped: test.results.every((result) => result.status === 'skipped'),
        durationMs: test.results[0]?.duration,
        retries: Math.max(0, test.results.length - 1),
        setup: test.annotations
          .filter((annotation) => annotation.type === 'database-setup')
          .map((annotation) => JSON.parse(annotation.description)),
      })),
    ),
    ...(suite.suites ?? []).flatMap((child) => tests(child, titles)),
  ];
}
function summarize(values) {
  if (!values.length) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    min: sorted[0],
    max: sorted.at(-1),
  };
}
for (let run = 1; run <= runs; run++) {
  for (const [variant, { directory, workers }] of variants.entries()) {
    const label = `${variant + 1}-${basename(directory)}-${run}`;
    console.log(`Running ${label}`);
    const started = performance.now();
    const child = spawn(
      'npm',
      [
        'run',
        'test:e2e',
        '--',
        '--reporter=json',
        '--retries=0',
        ...(workers === undefined ? [] : [`--workers=${workers}`]),
      ],
      {
        cwd: directory,
        env: {
          ...process.env,
          FLASHWRIGHT_SESSION: args.includes('--warm-session') ? '1' : '0',
          ...(args.includes('--cold-cache') ? { E2E_CACHE: '0' } : {}),
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    const code = await new Promise((resolveExit, reject) => {
      child.once('error', reject);
      child.once('close', resolveExit);
    });
    const wallSeconds = (performance.now() - started) / 1000;
    writeFileSync(join(output, `${label}.stdout`), stdout);
    writeFileSync(join(output, `${label}.stderr`), stderr);
    let report;
    try {
      report = JSON.parse(stdout.slice(stdout.indexOf('{')));
    } catch {
      throw new Error(
        `Runner exited ${code} without a JSON report; inspect ${join(output, `${label}.stderr`)}`,
      );
    }
    const cases = tests(report);
    const signature = JSON.stringify(
      cases.map((test) => `${test.key}: ${test.expectedStatus}: ${test.skipped}`).sort(),
    );
    coverage ??= signature;
    const result = {
      directory,
      workers,
      configuredWorkers: report.config.workers,
      isolation:
        report.config.metadata?.e2eIsolation ?? process.env['FLASHWRIGHT_ISOLATION'] ?? 'recycled',
      warmSession: args.includes('--warm-session'),
      run,
      code,
      wallSeconds,
      stats: report.stats,
      sameCoverage: signature === coverage,
      preparation: report.config.metadata?.e2eSetup,
      retries: cases.reduce((count, test) => count + test.retries, 0),
      setup: cases.flatMap((test) => test.setup),
      cases: cases.map(({ setup: _setup, ...test }) => test),
      slowestTests: cases
        .filter((test) => !test.skipped)
        .sort((a, b) => b.durationMs - a.durationMs)
        .slice(0, 10)
        .map(({ key, durationMs }) => ({ key, durationMs })),
    };
    results.push(result);
    writeFileSync(join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(
      JSON.stringify({ ...result, setup: undefined, cases: undefined, slowestTests: undefined }),
    );
  }
}
const summary = variants.map(({ directory, workers }) => {
  const samples = results.filter(
    (result) => result.directory === directory && result.workers === workers,
  );
  return {
    directory,
    workers,
    commandWallSeconds: summarize(samples.map((result) => result.wallSeconds)),
    runnerSeconds: summarize(samples.map((result) => result.stats.duration / 1000)),
    failures: samples.filter(
      (result) =>
        result.code !== 0 ||
        result.stats.unexpected > 0 ||
        result.stats.expected === 0 ||
        !result.sameCoverage,
    ).length,
    retries: samples.reduce((count, result) => count + result.retries, 0),
    flakyTests: samples.reduce((count, result) => count + result.stats.flaky, 0),
    databaseSetupMs: Object.fromEntries(
      ['cloneMs', 'startMs', 'settingsMs'].map((key) => [
        key,
        summarize(samples.flatMap((result) => result.setup.map((setup) => setup[key]))),
      ]),
    ),
  };
});
writeFileSync(join(output, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ output, summary }, null, 2));
if (summary.some((result) => result.failures || result.flakyTests || result.retries))
  process.exitCode = 1;
