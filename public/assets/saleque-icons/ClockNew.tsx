import * as React from "react";
const ClockNewSVGComponent = ({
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
      d="M12 20.5C16.8325 20.5 20.75 16.5825 20.75 11.75C20.75 6.91751 16.8325 3 12 3C7.16751 3 3.25 6.91751 3.25 11.75C3.25 16.5825 7.16751 20.5 12 20.5Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.0278 7.86121V12.7223H15.8889"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ClockNewSVGComponent;
