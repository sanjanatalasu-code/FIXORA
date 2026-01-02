
export type Language = 'EN' | 'HI' | 'TE';

export enum UserRole {
  GUEST = 'GUEST',
  CITIZEN = 'CITIZEN',
  AUTHORITY = 'AUTHORITY'
}

export type Category = 'Streetlight' | 'Garbage' | 'Water' | 'Road' | 'Sewage' | 'Encroachment' | 'Public Park' | 'Stray Animals' | 'Others';

export enum ComplaintStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  REOPENED = 'REOPENED'
}

export enum Urgency {
  NORMAL = 'NORMAL',
  MEDIUM = 'MEDIUM',
  EMERGENCY = 'EMERGENCY'
}

export interface Complaint {
  id: string;
  category: Category;
  description: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  image: string; // base64 or URL
  resolvedImage?: string;
  status: ComplaintStatus;
  urgency: Urgency;
  citizenId: string;
  createdAt: number;
  updatedAt: number;
  feedback?: string;
}

export interface TranslationSet {
  welcome: string;
  tagline: string;
  citizenEntry: string;
  authorityEntry: string;
  reportIssue: string;
  myComplaints: string;
  dashboard: string;
  analytics: string;
  category: string;
  description: string;
  location: string;
  submit: string;
  cancel: string;
  verificationFailed: string;
  verifySuccess: string;
  resolveIssue: string;
  approve: string;
  reopen: string;
  feedbackHint: string;
  resolved: string;
  notResolved: string;
  resolutionTitle: string;
  resolutionDescription: string;
  loginTitle: string;
  loginSubtitle: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  loginAction: string;
  categories: Record<Category, string>;
}
