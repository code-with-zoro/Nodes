import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 50" // Kept viewBox, text will be shorter
      width="120" // Adjusted width for "Nodes", can be fine-tuned
      height="30"
      aria-label="Nodes Logo"
      {...props}
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'hsl(var(--accent))', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <rect width="200" height="50" fill="transparent" />
      
      <text
        x="55" // Adjusted x for centering "Nodes"
        y="35"
        fontFamily="var(--font-geist-sans), Arial, sans-serif"
        fontSize="30"
        fontWeight="bold"
        fill="url(#grad1)"
      >
        Nodes
      </text>

      {/* Luffy's Straw Hat */}
      <g transform="translate(56, 4) scale(0.6)">
        {/* Hat body */}
        <path d="M 5,10 A 15,5 0 1,1 35,10" fill="#FFD700" stroke="#B8860B" strokeWidth="1" />
        {/* Hat top */}
        <path d="M 10,10 Q 20,0 30,10" fill="#FFD700" stroke="#B8860B" strokeWidth="1" />
        {/* Red band */}
        <path d="M 6,10 A 14,4 0 0,1 34,10" fill="none" stroke="#FF0000" strokeWidth="2" />
      </g>
    </svg>
  );
}
