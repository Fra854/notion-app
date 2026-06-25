const common = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function EditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 3.5 20 7l-11 11-4.5 1 1-4.5 11-11Z" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg {...common}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9.5h13V10" />
      <path d="M9.5 19.5V14h5v5.5" />
    </svg>
  );
}

export function HabitsIcon() {
  return (
    <svg {...common}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8.5 12.5 11 15l5-6" />
    </svg>
  );
}

export function JournalIcon() {
  return (
    <svg {...common}>
      <path d="M6 4.5h9.5A2.5 2.5 0 0 1 18 7v13H8.5A2.5 2.5 0 0 1 6 17.5v-13Z" />
      <path d="M9 9h6M9 12.5h6" />
    </svg>
  );
}

export function ProjectsIcon() {
  return (
    <svg {...common}>
      <path d="M4 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h7a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-10Z" />
    </svg>
  );
}

export function FinanceIcon() {
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5v9M9.5 9.8c0-1 1-1.8 2.5-1.8s2.5.7 2.5 1.6c0 2.2-5 1-5 3.2 0 .9 1 1.7 2.5 1.7s2.5-.8 2.5-1.7" />
    </svg>
  );
}

export function MoreIcon() {
  return (
    <svg {...common}>
      <circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MealIcon() {
  return (
    <svg {...common}>
      <path d="M7 3.5v7a2 2 0 1 0 4 0v-7M9 3.5v7" />
      <path d="M16 3.5c-1.5 0-2.5 1.6-2.5 4s1 4 2.5 4v9" />
    </svg>
  );
}

export function BookIcon() {
  return (
    <svg {...common}>
      <path d="M5 5.5C5 4.7 5.7 4 6.5 4H12v16H6.5A1.5 1.5 0 0 1 5 18.5v-13Z" />
      <path d="M19 5.5c0-.8-.7-1.5-1.5-1.5H12v16h5.5A1.5 1.5 0 0 0 19 18.5v-13Z" />
    </svg>
  );
}

export function MovieIcon() {
  return (
    <svg {...common}>
      <rect x="3.5" y="6" width="17" height="13" rx="1.5" />
      <path d="M3.5 9.5h17M7 6 9 9.5M13 6l2 3.5" />
    </svg>
  );
}

export function LanguageIcon() {
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.2 2.3 3.3 5.3 3.3 8.5s-1.1 6.2-3.3 8.5c-2.2-2.3-3.3-5.3-3.3-8.5S9.8 5.8 12 3.5Z" />
    </svg>
  );
}

export function GoalIcon() {
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
