import * as React from "react";
const InviteMemberSVGComponent = ({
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
      d="M18 13.5H22.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.25 11.25V15.75"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.375 15.75C12.4816 15.75 15 13.2316 15 10.125C15 7.0184 12.4816 4.5 9.375 4.5C6.2684 4.5 3.75 7.0184 3.75 10.125C3.75 13.2316 6.2684 15.75 9.375 15.75Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.5 19.5C3.42656 17.2078 6.14625 15.75 9.375 15.75C12.6037 15.75 15.3234 17.2078 17.25 19.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default InviteMemberSVGComponent;
