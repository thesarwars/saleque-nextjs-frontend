import * as React from "react";
const DoubleArrowRightSVGComponent = ({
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
      d="M5.25 4.5L12.75 12L5.25 19.5"
      stroke={color || "currentColor"}
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.75 4.5L20.25 12L12.75 19.5"
      stroke={color || "currentColor"}
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default DoubleArrowRightSVGComponent;
