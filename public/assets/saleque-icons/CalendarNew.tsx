import * as React from "react";
const CalendarNewSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M17.0003 5.10608L7.00044 5.10608C4.79136 5.10608 3.00052 6.89685 3.00044 9.10593L3.00015 16.8716C3.00007 19.0808 4.79095 20.8717 7.00015 20.8717H17.0003C19.2094 20.8717 21.0003 19.0808 21.0003 16.8717V9.10608C21.0003 6.89694 19.2094 5.10608 17.0003 5.10608Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.5 3.6217V6.6217"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.5 3.6217V6.6217"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.75 9.6217H20.25"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default CalendarNewSVGComponent;
