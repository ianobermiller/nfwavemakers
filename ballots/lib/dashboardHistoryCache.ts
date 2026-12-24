import type { ResultPage, StudentFeedbackSummary, SubmittedBallotSummary } from '../data/model.ts';
import type { QueryRequest } from './cursorList.ts';

interface HistorySource<T> {
  load(request: QueryRequest): Promise<ResultPage<T>>;
}

interface DashboardHistoryCache {
  sessionGeneration: number;
  sourceUserId: string | undefined;
  students: Map<string, HistorySource<StudentFeedbackSummary>>;
  judges: Map<string, HistorySource<SubmittedBallotSummary>>;
}

export const dashboardHistoryCache: DashboardHistoryCache = {
  sessionGeneration: 0,
  sourceUserId: undefined,
  students: new Map(),
  judges: new Map(),
};

/** Invalidate pending loads as well as cached rows, including same-user reauthentication. */
export function clearDashboardHistory(): void {
  dashboardHistoryCache.sessionGeneration += 1;
  dashboardHistoryCache.sourceUserId = undefined;
  dashboardHistoryCache.students.clear();
  dashboardHistoryCache.judges.clear();
}
