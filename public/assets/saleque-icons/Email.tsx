import * as React from "react";
const EmailSVGComponent = ({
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
      d="M2.32275 4.74207H21.6772V18.4515C21.6772 18.6654 21.5923 18.8705 21.441 19.0217C21.2898 19.173 21.0847 19.2579 20.8708 19.2579H3.12919C2.91531 19.2579 2.71019 19.173 2.55895 19.0217C2.40772 18.8705 2.32275 18.6654 2.32275 18.4515V4.74207Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.6772 4.74207L12 13.6129L2.32275 4.74207"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default EmailSVGComponent;
