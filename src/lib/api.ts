export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include',
  });

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      document.cookie = 'session_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
      window.location.href = '/auth/signin';
      // Never resolves - page will navigate away
      return new Promise(() => {}) as T;
    }
    const text = await res.text();
    throw new ApiError(text.trim(), res.status);
  }

  const contentType = res.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    return res.json();
  }
  return undefined as T;
}

// ---- Types ----

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Identity {
  id: string;
  user_id: string;
  blueprint: string;
  core_directives: string;
  active_goals: string;
  bio: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  identity_id: string;
  title: string;
  description: string;
  status: string;
  start_date: string;
  target_date: string;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  project_id: string;
  tag: string;
  title: string;
  description: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  identity_id: string;
  title: string;
  company: string;
  start_date: string;
  end_date: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  identity_id: string;
  name: string;
  level: string;
  success_rate: number;
  time_investment: number;
  created_at: string;
  updated_at: string;
}

export interface Evidence {
  id: string;
  project_id: string;
  identity_id: string;
  source: string;
  content: string;
  confidence: number;
  provenance: string;
  evidence_type: string;
  file_url: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  metadata: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link: string;
  created_at: string;
}

export interface TimelineEvent {
  id: string;
  identity_id: string;
  title: string;
  description: string;
  event_type: string;
  event_date: string;
  metadata: string;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  preferences: string;
  created_at: string;
  updated_at: string;
}

export interface ConnectorState {
  id: string;
  user_id: string;
  provider: string;
  status: string;
  last_synced_at: string | null;
  error_message: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  total_projects: number;
  total_skills: number;
  total_evidence: number;
  pending_evidence: number;
  total_experiences: number;
  active_experiences: number;
  recent_events: TimelineEvent[];
}

export interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
}

// ---- Auth ----

export function login(email: string, password: string) {
  return request<User>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(email: string, password: string, fullName: string) {
  return request<User>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, full_name: fullName }),
  });
}

export function forgotPassword(email: string) {
  return request<{ message: string }>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function logout() {
  return request<void>('/api/v1/auth/logout', {
    method: 'POST',
  });
}

// ---- User / Me ----

export function getMe() {
  return request<User>('/api/v1/me');
}

export function updateMe(data: { full_name: string; avatar_url: string }) {
  return request<User>('/api/v1/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ---- Identity / Profile ----

export function getProfile() {
  return request<Identity>('/api/v1/identity/profile');
}

export function updateProfile(data: { bio: string; title: string; blueprint: string }) {
  return request<Identity>('/api/v1/identity/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ---- Projects ----

export function getProjects() {
  return request<Project[]>('/api/v1/projects');
}

export function getProject(id: string) {
  return request<Project>(`/api/v1/projects/${id}`);
}

export function createProject(data: Partial<Project>) {
  return request<Project>('/api/v1/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateProject(id: string, data: Partial<Project>) {
  return request<Project>(`/api/v1/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteProject(id: string) {
  return request<void>(`/api/v1/projects/${id}`, { method: 'DELETE' });
}

export function getMilestones(projectId: string) {
  return request<Milestone[]>(`/api/v1/projects/${projectId}/milestones`);
}

export function createMilestone(projectId: string, data: Partial<Milestone>) {
  return request<Milestone>(`/api/v1/projects/${projectId}/milestones`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ---- Experiences ----

export function getExperiences() {
  return request<Experience[]>('/api/v1/experiences');
}

export function createExperience(data: Partial<Experience>) {
  return request<Experience>('/api/v1/experiences', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateExperience(id: string, data: Partial<Experience>) {
  return request<Experience>(`/api/v1/experiences/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteExperience(id: string) {
  return request<void>(`/api/v1/experiences/${id}`, { method: 'DELETE' });
}

// ---- Skills ----

export function getSkills() {
  return request<Skill[]>('/api/v1/skills');
}

export function createSkill(data: Partial<Skill>) {
  return request<Skill>('/api/v1/skills', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateSkill(id: string, data: Partial<Skill>) {
  return request<Skill>(`/api/v1/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteSkill(id: string) {
  return request<void>(`/api/v1/skills/${id}`, { method: 'DELETE' });
}

// ---- Evidence ----

export function getEvidence() {
  return request<Evidence[]>('/api/v1/evidence');
}

export function createEvidence(data: Partial<Evidence>) {
  return request<Evidence>('/api/v1/evidence', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateEvidence(id: string, data: Partial<Evidence>) {
  return request<Evidence>(`/api/v1/evidence/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function approveEvidence(id: string) {
  return request<void>(`/api/v1/evidence/${id}/approve`, { method: 'PUT' });
}

export function rejectEvidence(id: string) {
  return request<void>(`/api/v1/evidence/${id}/reject`, { method: 'PUT' });
}

export function deleteEvidence(id: string) {
  return request<void>(`/api/v1/evidence/${id}`, { method: 'DELETE' });
}

// ---- Timeline ----

export function getTimeline() {
  return request<TimelineEvent[]>('/api/v1/timeline');
}

export function createTimelineEvent(data: Partial<TimelineEvent>) {
  return request<TimelineEvent>('/api/v1/timeline', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTimelineEvent(id: string, data: Partial<TimelineEvent>) {
  return request<TimelineEvent>(`/api/v1/timeline/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTimelineEvent(id: string) {
  return request<void>(`/api/v1/timeline/${id}`, { method: 'DELETE' });
}

// ---- Conversations ----

export function getConversations() {
  return request<Conversation[]>('/api/v1/conversations');
}

export function createConversation(data: { title: string }) {
  return request<Conversation>('/api/v1/conversations', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteConversation(id: string) {
  return request<void>(`/api/v1/conversations/${id}`, { method: 'DELETE' });
}

export function getMessages(conversationId: string) {
  return request<Message[]>(`/api/v1/conversations/${conversationId}/messages`);
}

export function sendMessage(conversationId: string, content: string) {
  return request<Message>(`/api/v1/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

// ---- Notifications ----

export function getNotifications() {
  return request<Notification[]>('/api/v1/notifications');
}

export function markNotificationRead(id: string) {
  return request<void>(`/api/v1/notifications/${id}/read`, { method: 'PUT' });
}

export function markAllNotificationsRead() {
  return request<void>('/api/v1/notifications/read-all', { method: 'PUT' });
}

export function deleteNotification(id: string) {
  return request<void>(`/api/v1/notifications/${id}`, { method: 'DELETE' });
}

// ---- Settings ----

export function getSettings() {
  return request<UserSettings>('/api/v1/settings');
}

export function updateSettings(preferences: string) {
  return request<UserSettings>('/api/v1/settings', {
    method: 'PUT',
    body: JSON.stringify({ preferences }),
  });
}

// ---- Connectors ----

export function getConnectors() {
  return request<ConnectorState[]>('/api/v1/connectors');
}

export function connectConnector(provider: string) {
  return request<void>(`/api/v1/connectors/${provider}/connect`, { method: 'PUT' });
}

export function disconnectConnector(provider: string) {
  return request<void>(`/api/v1/connectors/${provider}/disconnect`, { method: 'PUT' });
}

// ---- Dashboard ----

export function getDashboard() {
  return request<DashboardData>('/api/v1/dashboard');
}

// ---- Search ----

export function searchAll(q: string) {
  return request<SearchResult[]>(`/api/v1/search?q=${encodeURIComponent(q)}`);
}
