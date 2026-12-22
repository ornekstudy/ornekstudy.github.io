const marks = {
  today: <>
    <path fill="currentColor" fillOpacity=".19" stroke="none" d="M3 5h18v5H3z"/>
    <rect x="3" y="4.7" width="18" height="16.3" rx="3"/>
    <path d="M7.6 2.7v4m8.8-4v4M3 10h18"/>
    <path fill="currentColor" stroke="none" d="M7 13h4.7v4.7H7z" />
  </>,
  exam: <>
    <path fill="currentColor" fillOpacity=".19" stroke="none" d="M3 12A9 9 0 0 0 12 21V12Z"/>
    <path d="M13.6 3.2a9 9 0 1 0 7.2 7.2M12 7a5 5 0 1 0 5 5M12 12l6-6"/>
    <path fill="currentColor" stroke="none" d="m15.7 5.3 4-4 .4 2.7 2.7.4-4.1 4.1-3-.2Z"/>
  </>,
  math: <>
    <path fill="currentColor" fillOpacity=".19" stroke="none" d="M12 6.5c-3-2-6-2.1-10-1.7v13c4.4-.4 7.3-.1 10 1.9z"/>
    <path d="M12 6.5c-3-2-6-2.1-10-1.7v13c4.4-.4 7.3-.1 10 1.9 2.7-2 5.6-2.3 10-1.9v-13c-4-.4-7-.3-10 1.7v13.1"/>
    <path fill="currentColor" stroke="none" d="M15.5 5.3 19 5v8l-1.7-1.3-1.8 1.9Z"/>
  </>,
  practice: <>
    <path d="M10.5 4h-5A2.5 2.5 0 0 0 3 6.5v12A2.5 2.5 0 0 0 5.5 21h12a2.5 2.5 0 0 0 2.5-2.5V14"/>
    <path fill="currentColor" fillOpacity=".19" stroke="none" d="m8 16 1-4 8-8 3 3-8 8z"/>
    <path d="m8 16 .9-4 8.7-8.7a2 2 0 0 1 2.8 0l.3.3a2 2 0 0 1 0 2.8L12 15Z"/>
    <path fill="currentColor" stroke="none" d="m15 5.7 2.7-2.8 2 .1 1.7 1.8-.5 1.9-2.6 2.4Z"/>
  </>,
  results: <>
    <path d="M3 20.5h18"/>
    <path fill="currentColor" fillOpacity=".19" stroke="none" d="M4.3 12h3v5.5h-3zM10.5 7.5h3v10h-3z"/>
    <path d="M4.3 17.2V12h3v5.2m3.2 0V7.5h3v9.7"/>
    <path fill="currentColor" stroke="none" d="M16 17.95V3h4.6v14.95Z"/>
  </>,
};

export function PrimaryNavIcon({ tone }: { tone: keyof typeof marks }) {
  return (
    <svg className="primary-nav-icon" width="22" height="22" viewBox="0 0 24 24"
      aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.65}
      strokeLinejoin="round" strokeLinecap="round">
      {marks[tone]}
    </svg>
  );
}
