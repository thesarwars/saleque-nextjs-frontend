import * as React from "react";
const ToggleColSpanSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M8.25 4.5V19.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.0003 4.5L7.00043 4.5C4.79136 4.5 3.00052 6.29077 3.00043 8.49984L3.00016 15.4998C3.00007 17.709 4.79095 19.5 7.00015 19.5H17.0003C19.2094 19.5 21.0003 17.7091 21.0003 15.5V8.5C21.0003 6.29086 19.2094 4.5 17.0003 4.5Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ToggleColSpanSVGComponent;
