import type { DayOfWeek, ProjectStatus, SkillLevel, Skill, CareerInterest, TaskStatus } from './types'

export const ALLOWED_EMAIL_DOMAINS = ['ac.id', 'eduvance.ac.id', 'student.ac.id']
export const SEMESTER_MIN = 3
export const SEMESTER_MAX = 6
export const MAX_INTERESTS = 3
export const MAX_EVIDENCE_BYTES = 2 * 1024 * 1024
export const DAYS: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
export const DAY_LABEL: Record<DayOfWeek, { id: string; en: string }> = {
  MON: { id: 'Sen', en: 'Mon' },
  TUE: { id: 'Sel', en: 'Tue' },
  WED: { id: 'Rab', en: 'Wed' },
  THU: { id: 'Kam', en: 'Thu' },
  FRI: { id: 'Jum', en: 'Fri' },
  SAT: { id: 'Sab', en: 'Sat' },
  SUN: { id: 'Min', en: 'Sun' },
}
export const LEVELS: SkillLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']
export const LEVEL_SCORE: Record<SkillLevel, number> = {
  BEGINNER: 0.3,
  INTERMEDIATE: 0.55,
  ADVANCED: 0.8,
  EXPERT: 1,
}
export const TASK_STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE']
export const VISIBLE_PROJECT_STATUSES: ProjectStatus[] = ['OPEN', 'IN_PROGRESS']
export const STORAGE_KEY = 'eduvance.app.v1'
export const SESSION_KEY = 'eduvance.session.v1'

export const SKILLS: Skill[] = [
  { id: 'sk_ui', slug: 'ui-design', name: 'UI Design', category: 'design' },
  { id: 'sk_ux', slug: 'ux-research', name: 'UX Research', category: 'design' },
  { id: 'sk_figma', slug: 'figma', name: 'Figma', category: 'design' },
  { id: 'sk_branding', slug: 'branding', name: 'Branding', category: 'design' },
  { id: 'sk_illustration', slug: 'illustration', name: 'Illustration', category: 'design' },
  { id: 'sk_frontend', slug: 'frontend', name: 'Frontend Development', category: 'engineering' },
  { id: 'sk_backend', slug: 'backend', name: 'Backend Development', category: 'engineering' },
  { id: 'sk_react', slug: 'react', name: 'React', category: 'engineering' },
  { id: 'sk_nextjs', slug: 'nextjs', name: 'Next.js', category: 'engineering' },
  { id: 'sk_node', slug: 'nodejs', name: 'Node.js', category: 'engineering' },
  { id: 'sk_python', slug: 'python', name: 'Python', category: 'engineering' },
  { id: 'sk_typescript', slug: 'typescript', name: 'TypeScript', category: 'engineering' },
  { id: 'sk_mobile', slug: 'mobile-development', name: 'Mobile Development', category: 'engineering' },
  { id: 'sk_devops', slug: 'devops', name: 'DevOps', category: 'engineering' },
  { id: 'sk_sql', slug: 'sql', name: 'SQL', category: 'data' },
  { id: 'sk_data_analysis', slug: 'data-analysis', name: 'Data Analysis', category: 'data' },
  { id: 'sk_data_viz', slug: 'data-visualization', name: 'Data Visualization', category: 'data' },
  { id: 'sk_ml', slug: 'machine-learning', name: 'Machine Learning', category: 'data' },
  { id: 'sk_stats', slug: 'statistics', name: 'Statistics', category: 'data' },
  { id: 'sk_spreadsheet', slug: 'spreadsheet', name: 'Spreadsheet', category: 'data' },
  { id: 'sk_writing', slug: 'technical-writing', name: 'Technical Writing', category: 'communication' },
  { id: 'sk_public_speaking', slug: 'public-speaking', name: 'Public Speaking', category: 'communication' },
  { id: 'sk_presentation', slug: 'presentation', name: 'Presentation', category: 'communication' },
  { id: 'sk_translation', slug: 'translation', name: 'Translation', category: 'communication' },
  { id: 'sk_facilitation', slug: 'facilitation', name: 'Facilitation', category: 'communication' },
  { id: 'sk_community', slug: 'community-building', name: 'Community Building', category: 'business' },
  { id: 'sk_pm', slug: 'product-management', name: 'Product Management', category: 'business' },
  { id: 'sk_research', slug: 'research', name: 'Research', category: 'business' },
  { id: 'sk_marketing', slug: 'marketing', name: 'Marketing', category: 'business' },
  { id: 'sk_planning', slug: 'project-planning', name: 'Project Planning', category: 'business' },
  { id: 'sk_agile', slug: 'agile', name: 'Agile / Scrum', category: 'business' },
  { id: 'sk_graphql', slug: 'graphql', name: 'GraphQL', category: 'engineering' },
  { id: 'sk_testing', slug: 'software-testing', name: 'Software Testing', category: 'engineering' },
  { id: 'sk_accessibility', slug: 'accessibility', name: 'Accessibility', category: 'design' },
  { id: 'sk_content', slug: 'content-strategy', name: 'Content Strategy', category: 'communication' },
  { id: 'sk_video', slug: 'video-editing', name: 'Video Editing', category: 'design' },
  { id: 'sk_photography', slug: 'photography', name: 'Photography', category: 'design' },
  { id: 'sk_git', slug: 'git', name: 'Git', category: 'engineering' },
  { id: 'sk_api', slug: 'api-design', name: 'API Design', category: 'engineering' },
  { id: 'sk_design_system', slug: 'design-system', name: 'Design System', category: 'design' },
]

export const INTERESTS: CareerInterest[] = [
  { id: 'in_fe', slug: 'frontend-engineer', name: 'Frontend Engineer', description: 'Membangun antarmuka web yang cepat dan aksesibel.' },
  { id: 'in_be', slug: 'backend-engineer', name: 'Backend Engineer', description: 'Merancang API, data, dan sistem yang handal.' },
  { id: 'in_pd', slug: 'product-designer', name: 'Product Designer', description: 'Merancang pengalaman produk berbasis riset.' },
  { id: 'in_da', slug: 'data-analyst', name: 'Data Analyst', description: 'Mengubah data menjadi keputusan.' },
  { id: 'in_ml', slug: 'ml-engineer', name: 'ML Engineer', description: 'Membangun model dan sistem pembelajaran mesin.' },
  { id: 'in_pm', slug: 'product-manager', name: 'Product Manager', description: 'Memimpin strategi dan prioritas produk.' },
  { id: 'in_uxr', slug: 'ux-researcher', name: 'UX Researcher', description: 'Memahami pengguna lewat riset kualitatif dan kuantitatif.' },
  { id: 'in_devops', slug: 'devops-engineer', name: 'DevOps Engineer', description: 'Mengelola deploy, infra, dan observability.' },
  { id: 'in_qa', slug: 'qa-engineer', name: 'QA Engineer', description: 'Menjaga kualitas lewat pengujian otomatis dan manual.' },
  { id: 'in_marketing', slug: 'digital-marketer', name: 'Digital Marketer', description: 'Mengembangkan audiens dan kampanye digital.' },
  { id: 'in_content', slug: 'content-creator', name: 'Content Creator', description: 'Membuat konten informasi dan kreatif.' },
  { id: 'in_edu', slug: 'educator', name: 'Educator', description: 'Mendesain pengalaman belajar.' },
  { id: 'in_entrep', slug: 'entrepreneur', name: 'Entrepreneur', description: 'Membangun solusi dan usaha baru.' },
  { id: 'in_cs', slug: 'computer-scientist', name: 'Computer Scientist', description: 'Mendalami fondasi komputasi dan algoritma.' },
  { id: 'in_leader', slug: 'community-leader', name: 'Community Leader', description: 'Menggerakkan komunitas dan kolaborasi.' },
]
