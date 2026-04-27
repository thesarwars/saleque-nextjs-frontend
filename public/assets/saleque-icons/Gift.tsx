import * as React from "react";
const GiftSVGComponent = ({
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
      d="M20.25 7.3667H3.75C3.33579 7.3667 3 7.70249 3 8.1167V11.1167C3 11.5309 3.33579 11.8667 3.75 11.8667H20.25C20.6642 11.8667 21 11.5309 21 11.1167V8.1167C21 7.70249 20.6642 7.3667 20.25 7.3667Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.5 11.8667V18.6167C19.5 18.8156 19.421 19.0064 19.2803 19.147C19.1397 19.2877 18.9489 19.3667 18.75 19.3667H5.25C5.05109 19.3667 4.86032 19.2877 4.71967 19.147C4.57902 19.0064 4.5 18.8156 4.5 18.6167V11.8667"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 7.3667V19.3667"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.5741 2.79265C17.4497 3.66827 17.5012 5.14202 16.5741 5.96327C14.9887 7.36671 12 7.36671 12 7.36671C12 7.36671 12 4.37796 13.4062 2.79265C14.2247 1.86546 15.6984 1.91702 16.5741 2.79265Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.4257 2.79265C6.55008 3.66827 6.49852 5.14202 7.4257 5.96327C9.01102 7.36671 11.9998 7.36671 11.9998 7.36671C11.9998 7.36671 11.9998 4.37796 10.5935 2.79265C9.77508 1.86546 8.30133 1.91702 7.4257 2.79265Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default GiftSVGComponent;
