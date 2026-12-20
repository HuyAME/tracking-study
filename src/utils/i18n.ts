import { Language, PageId } from '../types';

export const PAGE_TITLES: Record<Language, Record<PageId, string>> = {
  vi: {
    planner: 'Kế hoạch học tập',
    library: 'Thư viện tài liệu',
    community: 'Cộng đồng lớp 11.1',
    progress: 'Tiến độ & Pomodoro',
    profile: 'Hồ sơ cá nhân',
  },
  en: {
    planner: 'Study Planner',
    library: 'Resource Library',
    community: 'Class 11.1 Community',
    progress: 'Progress & Pomodoro',
    profile: 'Personal Profile',
  },
};

export const NAV_LABELS: Record<Language, Record<PageId, string>> = {
  vi: {
    planner: 'Kế hoạch',
    library: 'Thư viện tài liệu',
    community: 'Cộng đồng',
    progress: 'Tiến độ',
    profile: 'Hồ sơ',
  },
  en: {
    planner: 'Planner',
    library: 'Library',
    community: 'Community',
    progress: 'Progress',
    profile: 'Profile',
  },
};
