import * as React from "react";
const CircleSVGComponent = ({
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
    <rect
      x={2}
      y={2}
      width={20}
      height={20}
      rx={10}
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
  </svg>
);
export default CircleSVGComponent;
