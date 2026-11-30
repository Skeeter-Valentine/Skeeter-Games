// Drawings for Skeeter Feeder: a hungry round-cheeked kid (the "tree") and an
// ice cream cone (the "tent"). The kid's face never changes, so it never
// hints which cone belongs to which kid.

export function Kid() {
  return <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="se-kid">
    <ellipse cx="20" cy="23" rx="18" ry="15.5" fill="#ffd2ad" stroke="#5b3825" strokeWidth="2" />
    <path d="M14.5 35.5q5.5 2.4 11 0" fill="none" stroke="#d9a07c" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M9 13c2-7 9-9 13-8 1-2 4-3 6-2-2 1-2 2-1 3 4 1 6 4 6 7-5-3-11-4-17-2-3 1-5 1-7 2Z" fill="#8a4b2a" stroke="#5b3825" strokeWidth="1.5" strokeLinejoin="round" />
    <ellipse cx="9.5" cy="27" rx="5.8" ry="4.3" fill="#ff8f9c" opacity="0.75" />
    <ellipse cx="30.5" cy="27" rx="5.8" ry="4.3" fill="#ff8f9c" opacity="0.75" />
    <circle cx="14.5" cy="19.5" r="2" fill="#3a2418" />
    <circle cx="25.5" cy="19.5" r="2" fill="#3a2418" />
    <ellipse cx="20" cy="29" rx="4" ry="3.6" fill="#7a2b2b" stroke="#3a2418" strokeWidth="2" />
    <path d="M18 30.5q2-1.5 4 0" fill="#ff8f9c" />
    <path d="M23.5 31.5q1 3-0.2 4.6q-1.4-1.6 0.2-4.6Z" fill="#9fd6ff" />
  </svg>;
}

export function Cone() {
  return <svg viewBox="0 0 32 40" aria-hidden="true" focusable="false" className="se-cone">
    <path d="M7 17h18L16 38Z" fill="#e3a157" stroke="#6b3f17" strokeWidth="2" strokeLinejoin="round" />
    <path d="M10 21l9 9M14 18l8 8M9 24l5 5M18 18l5 5M22 21l-10 10M18 18l-9 9M14 18l-4 4" stroke="#a8692c" strokeWidth="1.2" />
    <path d="M6 17c-2-6 3-12 10-12s12 6 10 12c-1 2-2 0-3 3s-2 0-3-1-2 2-4 1-2-2-4 0-3 0-3-2-2 0-3 0Z" fill="#ff9ec4" stroke="#8c2f57" strokeWidth="2" strokeLinejoin="round" />
    <path d="M10 10q3-3 7-3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
    <circle cx="16" cy="4.5" r="3" fill="#e2263f" stroke="#7d1020" strokeWidth="1.3" />
  </svg>;
}
