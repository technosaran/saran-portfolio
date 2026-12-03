import dns from 'node:dns';
import type { ActivityCalendarDay } from './github.service';

// Ensure IPv4 first to avoid Windows Node.js undici IPv6 connection timeouts
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore in environments where not supported
}

export const LEETCODE_USERNAME = 'techno_saran';

export interface LeetCodeDifficultyCount {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
  submissions: number;
}

export interface LeetCodeLanguageStat {
  languageName: string;
  problemsSolved: number;
  share: number;
}

export interface LeetCodeTopicStat {
  title: string;
  tagSlug: string;
  count: number;
  complexity: string;
  desc: string;
  tag: string;
}

export interface LeetCodeRecentSubmission {
  id?: string;
  title: string;
  titleSlug: string;
  timestamp: string;
  statusDisplay: string;
  lang: string;
}

export interface LeetCodeSolutionItem {
  title: string;
  problemNumber: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  language: string;
  time: string;
  space: string;
  code: string;
  explanation: string;
}

export interface LeetCodeBadge {
  id: string;
  displayName: string;
  icon: string;
}

export interface LeetCodeContestRanking {
  attendedContestsCount: number;
  rating: number;
  globalRanking: number;
  totalParticipants?: number;
  topPercentage: number;
}

export interface LeetCodeActivityData {
  username: string;
  realName?: string;
  avatarUrl?: string;
  ranking: number;
  reputation?: number;
  totalSolved: number;
  totalQuestions: number;
  easySolved: number;
  totalEasy: number;
  mediumSolved: number;
  totalMedium: number;
  hardSolved: number;
  totalHard: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  streak: number;
  totalActiveDays: number;
  activeYears?: number[];
  languages: LeetCodeLanguageStat[];
  topics: LeetCodeTopicStat[];
  recentSubmissions: LeetCodeRecentSubmission[];
  recentAllSubmissions?: LeetCodeRecentSubmission[];
  badges?: LeetCodeBadge[];
  contestRanking?: LeetCodeContestRanking | null;
  solutions: LeetCodeSolutionItem[];
  calendar?: ActivityCalendarDay[];
  source?: 'live' | 'fallback';
  fetchedAt?: string;
}

export interface FetchLeetCodeOptions {
  revalidate?: number;
}

const TOPIC_METADATA: Record<string, { title: string; tag: string; complexity: string; desc: string }> = {
  'array': {
    title: 'Arrays & Slicing',
    tag: 'Arrays',
    complexity: 'O(N) Time · O(1) Space',
    desc: 'In-place transformations, element frequency tracking, prefix sums, and index-based lookups.',
  },
  'hash-table': {
    title: 'Hash Tables & Sets',
    tag: 'Hash Table',
    complexity: 'O(1) Average Lookup',
    desc: 'Constant-time complement lookups, frequency counting, duplicate detection, and index mapping.',
  },
  'string': {
    title: 'Strings & Parsing',
    tag: 'Strings',
    complexity: 'O(N) Time · O(1) Space',
    desc: 'Substring matching, pattern evaluation, character frequencies, palindromes, and tokenization.',
  },
  'two-pointers': {
    title: 'Two Pointers & Intervals',
    tag: 'Pointers',
    complexity: 'O(N) Time · O(1) Space',
    desc: 'Fast and slow pointer cycles, converging boundary searches, and opposite-end traversals.',
  },
  'dynamic-programming': {
    title: 'Dynamic Programming',
    tag: 'DP',
    complexity: 'O(N) Time · O(N) Space',
    desc: 'Optimal substructure analysis, state transitions, memoization caches, and bottom-up tabulation.',
  },
  'database': {
    title: 'Database & SQL Engineering',
    tag: 'Database',
    complexity: 'O(N) Scan · Index Scans',
    desc: 'Inner/Left Joins, window functions, conditional aggregations, grouping, and subqueries.',
  },
  'math': {
    title: 'Math & Number Logic',
    tag: 'Math',
    complexity: 'O(log N) Time',
    desc: 'Digit manipulation, divisibility conditions, prime factors, and modular arithmetic.',
  },
  'sorting': {
    title: 'Sorting & Ranking',
    tag: 'Sorting',
    complexity: 'O(N log N) Time',
    desc: 'Custom multi-key sorting, stable rank ordering, and pivot-based element partitions.',
  },
  'binary-search': {
    title: 'Binary Search',
    tag: 'Binary Search',
    complexity: 'O(log N) Time · O(1) Space',
    desc: 'Monotonic search spaces, lower/upper bound queries, and rotated array partitioning.',
  },
  'sliding-window': {
    title: 'Sliding Window',
    tag: 'Window',
    complexity: 'O(N) Time · O(K) Space',
    desc: 'Contiguous subarray bounds, dynamic window expansion/contraction, and frequency invariants.',
  },
  'stack': {
    title: 'Stacks & Monotonic Queues',
    tag: 'Stack',
    complexity: 'O(N) Amortized',
    desc: 'Bracket validation, expression parsing, next-greater element spans, and LIFO state.',
  },
  'linked-list': {
    title: 'Linked Lists',
    tag: 'Linked List',
    complexity: 'O(N) Time · O(1) Space',
    desc: 'Pointer rewiring, cycle detection, list reversal, and dummy-node merging.',
  },
  'tree': {
    title: 'Trees & BST',
    tag: 'Trees',
    complexity: 'O(N) Traversal',
    desc: 'Recursive tree traversals, BST invariants, lowest common ancestors, and path sums.',
  },
  'depth-first-search': {
    title: 'Depth-First Search',
    tag: 'DFS',
    complexity: 'O(V + E) Time',
    desc: 'Recursive backtracking, connected component exploration, and graph/tree path traversal.',
  },
  'breadth-first-search': {
    title: 'Breadth-First Search',
    tag: 'BFS',
    complexity: 'O(V + E) Time',
    desc: 'Shortest unweighted paths, level-order tree traversal, and multi-source wave expansion.',
  },
  'graph': {
    title: 'Graphs & Connectivity',
    tag: 'Graphs',
    complexity: 'O(V + E) Time',
    desc: 'Topological sorting, shortest-path routing, cycle detection, and adjacency representations.',
  },
  'greedy': {
    title: 'Greedy Algorithms',
    tag: 'Greedy',
    complexity: 'O(N log N) Optimal',
    desc: 'Locally optimal choice proofs, interval scheduling, and priority-driven selection.',
  },
  'backtracking': {
    title: 'Backtracking & Search',
    tag: 'Backtracking',
    complexity: 'Pruned State Tree',
    desc: 'Combinatorial generation, constraint satisfaction, and state-space pruning.',
  },
  'heap-priority-queue': {
    title: 'Heaps & Priority Queues',
    tag: 'Heap',
    complexity: 'O(N log K) Time',
    desc: 'Top-K streaming selection, k-way merging, and dynamic min/max priority tracking.',
  },
  'bit-manipulation': {
    title: 'Bit Manipulation',
    tag: 'Bitwise',
    complexity: 'O(1) Word Ops',
    desc: 'XOR cancellation tricks, bitmask state encoding, and fast parity checks.',
  },
  'matrix': {
    title: 'Matrix & Grid Traversal',
    tag: 'Matrix',
    complexity: 'O(M · N) Time',
    desc: '2D grid rotations, directional BFS/DFS, and in-place coordinate transformations.',
  },
  'trie': {
    title: 'Tries & Prefix Trees',
    tag: 'Trie',
    complexity: 'O(L) Lookup',
    desc: 'Prefix indexing, dictionary autocomplete, and bitwise XOR trie queries.',
  },
  'union-find': {
    title: 'Disjoint Set (Union-Find)',
    tag: 'Union Find',
    complexity: 'O(α(N)) Amortized',
    desc: 'Path compression, union by rank, and dynamic connected component tracking.',
  },
};

const FALLBACK_SUBMISSION_TIMESTAMPS: Record<string, number> = {
  '1796256000': 3,
};

export function parseSubmissionCalendarToDays(rawMap: Record<string, number>): ActivityCalendarDay[] {
  const byDate = new Map<string, number>();
  for (const [ts, count] of Object.entries(rawMap)) {
    if (!/^\d+$/.test(ts)) continue;
    const sec = Number.parseInt(ts, 10);
    if (!Number.isFinite(sec) || sec <= 0) continue;
    const d = new Date(sec * 1000);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    const safeCount = Math.max(0, Math.floor(Number(count) || 0));
    if (safeCount > 0) {
      byDate.set(key, (byDate.get(key) || 0) + safeCount);
    }
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({
      date,
      count,
      level: count >= 15 ? 4 : count >= 8 ? 3 : count >= 4 ? 2 : count > 0 ? 1 : 0,
    }));
}

function parseCalendarJsonString(calendarStr?: string | null): ActivityCalendarDay[] {
  if (typeof calendarStr !== 'string' || calendarStr.trim().length === 0) {
    return [];
  }
  try {
    const parsed = JSON.parse(calendarStr);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parseSubmissionCalendarToDays(parsed as Record<string, number>);
    }
  } catch {
    // Ignore malformed calendar JSON
  }
  return [];
}

function computeActiveDaysAndStreak(days: ActivityCalendarDay[]): { totalActiveDays: number; streak: number } {
  const activeDates = days.filter((d) => d.count > 0).map((d) => d.date).sort();
  if (activeDates.length === 0) {
    return { totalActiveDays: 0, streak: 0 };
  }
  let maxStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < activeDates.length; i++) {
    const prev = Date.parse(`${activeDates[i - 1]}T00:00:00Z`);
    const curr = Date.parse(`${activeDates[i]}T00:00:00Z`);
    const diffDays = Math.round((curr - prev) / 86_400_000);
    if (diffDays === 1) {
      currentStreak += 1;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
  }
  return { totalActiveDays: activeDates.length, streak: maxStreak };
}

function buildTopicStats(tagProblemCounts?: {
  fundamental?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
  intermediate?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
  advanced?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
}): LeetCodeTopicStat[] {
  const tagMap = new Map<string, { tagName: string; tagSlug: string; count: number }>();

  const addTags = (arr?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (!item?.tagName || item.problemsSolved <= 0) continue;
      const slug = (item.tagSlug || item.tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-')).trim();
      const existing = tagMap.get(slug);
      if (!existing || item.problemsSolved > existing.count) {
        tagMap.set(slug, {
          tagName: item.tagName,
          tagSlug: slug,
          count: item.problemsSolved,
        });
      }
    }
  };

  addTags(tagProblemCounts?.fundamental);
  addTags(tagProblemCounts?.intermediate);
  addTags(tagProblemCounts?.advanced);

  return Array.from(tagMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((item) => {
      const meta = TOPIC_METADATA[item.tagSlug];
      return {
        title: meta?.title || item.tagName,
        tagSlug: item.tagSlug,
        count: item.count,
        complexity: meta?.complexity || 'O(N) Optimal',
        desc: meta?.desc || `Applied algorithmic problem solving in ${item.tagName}.`,
        tag: meta?.tag || item.tagName,
      };
    });
}

function buildLanguageStats(
  rawLangs?: Array<{ languageName: string; problemsSolved: number }>
): LeetCodeLanguageStat[] {
  if (!Array.isArray(rawLangs) || rawLangs.length === 0) return [];
  const positiveLangs = rawLangs.filter((l) => l && l.problemsSolved > 0);
  if (positiveLangs.length === 0) return [];

  const totalSolvedLang = positiveLangs.reduce((acc, curr) => acc + curr.problemsSolved, 0) || 1;
  return positiveLangs
    .map((l) => ({
      languageName: l.languageName,
      problemsSolved: l.problemsSolved,
      share: Math.max(1, Math.round((l.problemsSolved / totalSolvedLang) * 100)),
    }))
    .sort((a, b) => b.problemsSolved - a.problemsSolved);
}

export const FALLBACK_LEETCODE_DATA: LeetCodeActivityData = {
  username: LEETCODE_USERNAME,
  realName: 'SARAN R',
  ranking: 5000001,
  reputation: 0,
  calendar: parseSubmissionCalendarToDays(FALLBACK_SUBMISSION_TIMESTAMPS),
  source: 'fallback',
  fetchedAt: '2026-12-03T02:35:00.000Z',
  totalSolved: 1,
  totalQuestions: 4129,
  easySolved: 1,
  totalEasy: 978,
  mediumSolved: 0,
  totalMedium: 2155,
  hardSolved: 0,
  totalHard: 996,
  totalSubmissions: 3,
  acceptedSubmissions: 1,
  acceptanceRate: 33.3,
  streak: 1,
  totalActiveDays: 1,
  activeYears: [2026],
  languages: [
    { languageName: 'Java', problemsSolved: 1, share: 100 },
  ],
  topics: [
    {
      title: TOPIC_METADATA.array.title,
      tagSlug: 'array',
      count: 1,
      complexity: TOPIC_METADATA.array.complexity,
      desc: TOPIC_METADATA.array.desc,
      tag: TOPIC_METADATA.array.tag,
    },
    {
      title: TOPIC_METADATA['hash-table'].title,
      tagSlug: 'hash-table',
      count: 1,
      complexity: TOPIC_METADATA['hash-table'].complexity,
      desc: TOPIC_METADATA['hash-table'].desc,
      tag: TOPIC_METADATA['hash-table'].tag,
    },
  ],
  recentSubmissions: [
    {
      id: '2208289531',
      title: 'Two Sum',
      titleSlug: 'two-sum',
      timestamp: '1796265363',
      statusDisplay: 'Accepted',
      lang: 'Java',
    },
  ],
  solutions: [
    {
      title: 'Two Sum (Optimal Hash Map Lookup)',
      problemNumber: 1,
      difficulty: 'Easy',
      category: 'Arrays & Hashing',
      language: 'Java',
      time: 'O(N) Single Pass',
      space: 'O(N) Auxiliary',
      explanation: 'Maintains a single-pass HashMap mapping value to index, yielding instant O(1) complement discovery.',
      code: `// LeetCode 1: Two Sum
// Language: Java
import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> lookup = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (lookup.containsKey(diff)) {
                return new int[] { lookup.get(diff), i };
            }
            lookup.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    },
  ],
};

const FULL_LEETCODE_GRAPHQL_QUERY = `
  query getUserProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
        starRating
        realName
        userAvatar
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
      tagProblemCounts {
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
      }
      userCalendar {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
      badges {
        id
        displayName
        icon
      }
    }
    recentAcSubmissionList(username: $username, limit: 15) {
      id
      title
      titleSlug
      timestamp
      lang
      langName
      statusDisplay
    }
    recentSubmissionList(username: $username, limit: 15) {
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
    }
  }
`;

const CORE_LEETCODE_GRAPHQL_QUERY = `
  query getUserProfileCore($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
        realName
        userAvatar
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
      tagProblemCounts {
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
      }
      userCalendar {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
    }
    recentAcSubmissionList(username: $username, limit: 15) {
      id
      title
      titleSlug
      timestamp
      lang
      langName
      statusDisplay
    }
  }
`;

function buildFetchCacheOption(options?: FetchLeetCodeOptions): RequestInit {
  if (options?.revalidate && options.revalidate > 0) {
    return { next: { revalidate: options.revalidate } };
  }
  return { cache: 'no-store' };
}

async function queryLeetCodeGraphQL(
  username: string,
  query: string,
  options?: FetchLeetCodeOptions
) {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://leetcode.com',
      Referer: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
    body: JSON.stringify({ query, variables: { username } }),
    ...buildFetchCacheOption(options),
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
  }

  return res.json();
}

export async function fetchLeetCodeData(
  username = LEETCODE_USERNAME,
  options?: FetchLeetCodeOptions
): Promise<LeetCodeActivityData> {
  const targetUsername = username.trim() || LEETCODE_USERNAME;

  try {
    // 1. Primary: Direct LeetCode GraphQL (full profile + stats + calendar + recent submissions)
    let gqlData: Record<string, unknown> | null = null;
    try {
      gqlData = await queryLeetCodeGraphQL(targetUsername, FULL_LEETCODE_GRAPHQL_QUERY, options);
      const dataObj = gqlData?.data as Record<string, unknown> | undefined;
      if (!dataObj?.matchedUser) {
        gqlData = await queryLeetCodeGraphQL(targetUsername, CORE_LEETCODE_GRAPHQL_QUERY, options);
      }
    } catch {
      // Try core query once if full query hit a field/timeout issue
      try {
        gqlData = await queryLeetCodeGraphQL(targetUsername, CORE_LEETCODE_GRAPHQL_QUERY, options);
      } catch {
        gqlData = null;
      }
    }

    const dataNode = gqlData?.data as {
      allQuestionsCount?: Array<{ difficulty: string; count: number }>;
      matchedUser?: {
        username?: string;
        profile?: {
          ranking?: number;
          reputation?: number;
          realName?: string;
          userAvatar?: string;
        };
        submitStatsGlobal?: {
          acSubmissionNum?: LeetCodeDifficultyCount[];
          totalSubmissionNum?: LeetCodeDifficultyCount[];
        };
        languageProblemCount?: Array<{ languageName: string; problemsSolved: number }>;
        tagProblemCounts?: {
          fundamental?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
          intermediate?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
          advanced?: Array<{ tagName: string; tagSlug?: string; problemsSolved: number }>;
        };
        userCalendar?: {
          activeYears?: number[];
          streak?: number;
          totalActiveDays?: number;
          submissionCalendar?: string;
        };
        badges?: LeetCodeBadge[];
      };
      recentAcSubmissionList?: Array<{
        id?: string;
        title: string;
        titleSlug: string;
        timestamp: string;
        lang?: string;
        langName?: string;
        statusDisplay?: string;
      }>;
      recentSubmissionList?: Array<{
        title: string;
        titleSlug: string;
        timestamp: string;
        statusDisplay: string;
        lang: string;
      }>;
      userContestRanking?: LeetCodeContestRanking | null;
    } | undefined;

    const matchedUser = dataNode?.matchedUser;
    if (matchedUser) {
      const qCounts = dataNode?.allQuestionsCount || [];
      const findQCount = (diff: string, fallback: number) =>
        qCounts.find((q) => q.difficulty === diff)?.count ?? fallback;

      const acStats = matchedUser.submitStatsGlobal?.acSubmissionNum || [];
      const totalStats = matchedUser.submitStatsGlobal?.totalSubmissionNum || [];
      const allAc = acStats.find((s) => s.difficulty === 'All');
      const easyAc = acStats.find((s) => s.difficulty === 'Easy');
      const mediumAc = acStats.find((s) => s.difficulty === 'Medium');
      const hardAc = acStats.find((s) => s.difficulty === 'Hard');
      const allTotal = totalStats.find((s) => s.difficulty === 'All');

      const totalSolved = allAc?.count ?? 0;
      const easySolved = easyAc?.count ?? 0;
      const mediumSolved = mediumAc?.count ?? 0;
      const hardSolved = hardAc?.count ?? 0;
      const acceptedSubmissions = allAc?.submissions ?? 0;
      const totalSubmissions = allTotal?.submissions ?? 0;
      const acceptanceRate =
        totalSubmissions > 0
          ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
          : 0;

      const languages = buildLanguageStats(matchedUser.languageProblemCount);
      const topics = buildTopicStats(matchedUser.tagProblemCounts);
      const calendarDays = parseCalendarJsonString(matchedUser.userCalendar?.submissionCalendar);
      const computedCal = computeActiveDaysAndStreak(calendarDays);

      let recentSubs: LeetCodeRecentSubmission[] = [];
      if (Array.isArray(dataNode?.recentAcSubmissionList)) {
        recentSubs = dataNode.recentAcSubmissionList.slice(0, 10).map((s) => ({
          id: s.id,
          title: s.title,
          titleSlug: s.titleSlug,
          timestamp: s.timestamp,
          statusDisplay: s.statusDisplay || 'Accepted',
          lang: s.langName || s.lang || 'Unknown',
        }));
      } else if (Array.isArray(dataNode?.recentSubmissionList)) {
        recentSubs = dataNode.recentSubmissionList
          .filter((s) => s.statusDisplay === 'Accepted')
          .slice(0, 10)
          .map((s) => ({
            title: s.title,
            titleSlug: s.titleSlug,
            timestamp: s.timestamp,
            statusDisplay: s.statusDisplay,
            lang: s.lang,
          }));
      }

      const recentAllSubmissions: LeetCodeRecentSubmission[] | undefined = Array.isArray(
        dataNode?.recentSubmissionList
      )
        ? dataNode.recentSubmissionList.slice(0, 10).map((s) => ({
            title: s.title,
            titleSlug: s.titleSlug,
            timestamp: s.timestamp,
            statusDisplay: s.statusDisplay,
            lang: s.lang,
          }))
        : undefined;

      return {
        username: matchedUser.username || targetUsername,
        realName: matchedUser.profile?.realName || undefined,
        avatarUrl: matchedUser.profile?.userAvatar || undefined,
        ranking: matchedUser.profile?.ranking ?? 0,
        reputation: matchedUser.profile?.reputation ?? 0,
        totalSolved,
        totalQuestions: findQCount('All', FALLBACK_LEETCODE_DATA.totalQuestions),
        easySolved,
        totalEasy: findQCount('Easy', FALLBACK_LEETCODE_DATA.totalEasy),
        mediumSolved,
        totalMedium: findQCount('Medium', FALLBACK_LEETCODE_DATA.totalMedium),
        hardSolved,
        totalHard: findQCount('Hard', FALLBACK_LEETCODE_DATA.totalHard),
        totalSubmissions,
        acceptedSubmissions,
        acceptanceRate,
        streak: matchedUser.userCalendar?.streak ?? computedCal.streak,
        totalActiveDays: matchedUser.userCalendar?.totalActiveDays ?? computedCal.totalActiveDays,
        activeYears: matchedUser.userCalendar?.activeYears,
        calendar: calendarDays,
        languages,
        topics,
        recentSubmissions: recentSubs,
        recentAllSubmissions,
        badges: Array.isArray(matchedUser.badges) ? matchedUser.badges : [],
        contestRanking: dataNode?.userContestRanking ?? null,
        solutions: targetUsername === LEETCODE_USERNAME ? FALLBACK_LEETCODE_DATA.solutions : [],
        source: 'live',
        fetchedAt: new Date().toISOString(),
      };
    }

    // 2. Secondary: Public mirror fallback if direct LeetCode GraphQL is blocked or rate-limited
    const mirrorRes = await fetch(
      `https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(targetUsername)}`,
      {
        ...buildFetchCacheOption(options),
        signal: AbortSignal.timeout(6000),
      }
    );

    if (mirrorRes.ok) {
      const data = await mirrorRes.json();
      const hasValidProfile =
        typeof data?.totalSolved === 'number' || typeof data?.ranking === 'number';

      if (hasValidProfile) {
        const acNum: LeetCodeDifficultyCount[] = data?.matchedUserStats?.acSubmissionNum || [];
        const totalNum: LeetCodeDifficultyCount[] =
          data?.matchedUserStats?.totalSubmissionNum || data?.totalSubmissions || [];

        const allAc = acNum.find((s) => s.difficulty === 'All');
        const allTot = totalNum.find((s) => s.difficulty === 'All');

        const acceptedSubmissions = allAc?.submissions ?? (data.totalSolved || 0);
        const totalSubmissions = allTot?.submissions ?? acceptedSubmissions;
        const acceptanceRate =
          totalSubmissions > 0
            ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
            : 0;

        const rawCal = data?.submissionCalendar;
        const calendarDays =
          typeof rawCal === 'string'
            ? parseCalendarJsonString(rawCal)
            : rawCal && typeof rawCal === 'object' && !Array.isArray(rawCal)
              ? parseSubmissionCalendarToDays(rawCal as Record<string, number>)
              : [];
        const computedCal = computeActiveDaysAndStreak(calendarDays);

        const rawRecent: Array<{
          title: string;
          titleSlug: string;
          timestamp: string;
          statusDisplay: string;
          lang: string;
        }> = Array.isArray(data.recentSubmissions) ? data.recentSubmissions : [];

        const acceptedRecent = rawRecent
          .filter((s) => s.statusDisplay === 'Accepted')
          .slice(0, 10)
          .map((s) => ({
            title: s.title,
            titleSlug: s.titleSlug,
            timestamp: s.timestamp,
            statusDisplay: s.statusDisplay,
            lang: s.lang,
          }));

        return {
          username: targetUsername,
          ranking: data.ranking ?? 0,
          reputation: data.reputation ?? 0,
          totalSolved: data.totalSolved ?? 0,
          totalQuestions: data.totalQuestions ?? FALLBACK_LEETCODE_DATA.totalQuestions,
          easySolved: data.easySolved ?? 0,
          totalEasy: data.totalEasy ?? FALLBACK_LEETCODE_DATA.totalEasy,
          mediumSolved: data.mediumSolved ?? 0,
          totalMedium: data.totalMedium ?? FALLBACK_LEETCODE_DATA.totalMedium,
          hardSolved: data.hardSolved ?? 0,
          totalHard: data.totalHard ?? FALLBACK_LEETCODE_DATA.totalHard,
          totalSubmissions,
          acceptedSubmissions,
          acceptanceRate,
          streak: computedCal.streak,
          totalActiveDays: computedCal.totalActiveDays,
          calendar: calendarDays,
          languages: [],
          topics: [],
          recentSubmissions: acceptedRecent,
          recentAllSubmissions: rawRecent.slice(0, 10),
          solutions: targetUsername === LEETCODE_USERNAME ? FALLBACK_LEETCODE_DATA.solutions : [],
          source: 'live',
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn(
      '[LEETCODE SERVICE ERROR] Engaging verified fallback:',
      err instanceof Error ? err.message : String(err)
    );
  }

  return {
    ...FALLBACK_LEETCODE_DATA,
    username: targetUsername,
  };
}
