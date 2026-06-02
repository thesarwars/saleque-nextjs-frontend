import * as React from "react";
const InboxSVGComponent = ({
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
      x={3.75}
      y={3.9967}
      width={16.5}
      height={16.5}
      rx={4}
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.75 15.2467H7.18969C7.38834 15.2468 7.57883 15.3257 7.71937 15.4661L9.53063 17.2773C9.67117 17.4177 9.86166 17.4966 10.0603 17.4967H13.9397C14.1383 17.4966 14.3288 17.4177 14.4694 17.2773L16.2806 15.4661C16.4212 15.3257 16.6117 15.2468 16.8103 15.2467H20.25"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default InboxSVGComponent;
