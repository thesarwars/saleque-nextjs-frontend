import * as React from "react";
const WarningCircleSVGComponent = ({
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
      d="M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
    />
    <path
      d="M12 12.6667V8"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 16.6666C12.5523 16.6666 13 16.2189 13 15.6666C13 15.1143 12.5523 14.6666 12 14.6666C11.4477 14.6666 11 15.1143 11 15.6666C11 16.2189 11.4477 16.6666 12 16.6666Z"
      fill={color || "currentColor"}
    />
  </svg>
);
export default WarningCircleSVGComponent;
