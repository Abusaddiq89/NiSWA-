export enum AppTab {
  Home = 'home',
  Challenge = 'challenge',
  Wall = 'wall',
  Compete = 'compete',
  Me = 'me',
}

export enum MeSubView {
  Members = 'members',
  Branches = 'branches',
  Events = 'events',
  Coach = 'coach',
  Admin = 'admin',
}

export type PoemCategory =
  | 'Weekly Challenge'
  | 'Advocacy'
  | 'Love'
  | 'Society'
  | 'Faith';

export type PoemLanguage = 'English' | 'Hausa' | 'Nupe';

export interface CommentItem {
  id: string;
  author: string;
  handle: string;
  text: string;
  createdAt: string;
}

export interface Performance {
  id: string;
  title: string;
  poetName: string;
  poetHandle: string;
  branchOrSchool: string;
  lga: string;
  category: PoemCategory;
  language: PoemLanguage;
  durationSec: number;
  isWeeklyEntry: boolean;
  weekLabel?: string;
  poemLines: string;
  waveformPeaks: number[];
  audioDataUrl?: string;
  videoDataUrl?: string;
  synthSeed: number;
  claps: number;
  comments: CommentItem[];
  createdAt: string;
}

export interface WeeklyPrompt {
  id: string;
  weekNumber: number;
  title: string;
  theme: PoemCategory;
  promptText: string;
  guidelines: string[];
  deadlineIso: string;
}

export type NigerZone = 'Zone A (South)' | 'Zone B (East)' | 'Zone C (North)';

export interface CompetitionSchool {
  id: string;
  schoolName: string;
  lga: string;
  zone: NigerZone;
  coordinator: string;
  leadPoets: string[];
  category: 'Senior Secondary' | 'Tertiary & Youth';
  roundReached: 'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale';
}

export interface JudgeScoreEntry {
  id: string;
  schoolId: string;
  round: 'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale';
  judgeName: string;
  voice: number;       // 0 - 25
  content: number;     // 0 - 25
  delivery: number;    // 0 - 25
  originality: number; // 0 - 25
  total: number;       // 0 - 100
  note: string;
  createdAt: string;
}

export interface CompetitionRound {
  id: string;
  name: string;
  dateLabel: string;
  venue: string;
  status: 'Completed' | 'Live Now' | 'Upcoming';
  summary: string;
}

export interface MemberProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  branch: string;
  lga: string;
  primaryLanguage: PoemLanguage;
  avatarUrl?: string;
  bio: string;
  signaturePoemTitle: string;
  signaturePoem: string;
  joinedYear: string;
}

export interface PendingMember {
  id: string;
  name: string;
  handle: string;
  branchOrSchool: string;
  lga: string;
  primaryLanguage: PoemLanguage;
  bio: string;
  samplePoemTitle: string;
  samplePoem: string;
  submittedAt: string;
}

export interface BranchNode {
  id: string;
  name: string;
  type: 'School' | 'LGA' | 'Zonal';
  zone: NigerZone;
  lga: string;
  coordinator: string;
  meetingSchedule: string;
  venue: string;
  memberCount: number;
  mapX: number; // 0 - 100 percentage in SVG map
  mapY: number; // 0 - 100 percentage in SVG map
}

export interface CommunityEvent {
  id: string;
  title: string;
  kind: 'Open Mic' | 'Workshop' | 'Competition' | 'Advocacy Slam';
  dateIso: string;
  timeLabel: string;
  venue: string;
  lga: string;
  host: string;
  description: string;
  rsvpCount: number;
  userRsvped: boolean;
}

export interface CoachSectionFeedback {
  questions: string[];
  suggestions: string[];
}

export interface VerseCoachFeedback {
  craftObservation: string;
  imagery: CoachSectionFeedback;
  rhythm: CoachSectionFeedback;
  structure: CoachSectionFeedback;
  stageDelivery: CoachSectionFeedback;
  breathCue: string;
}
