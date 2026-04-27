import * as React from "react";
const MeetingSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M15.4643 6.7063H4.09368C3.77969 6.7063 3.52515 7.00256 3.52515 7.36801V16.632C3.52515 16.9975 3.77969 17.2938 4.09368 17.2938H15.4643C15.7783 17.2938 16.0329 16.9975 16.0329 16.632V7.36801C16.0329 7.00256 15.7783 6.7063 15.4643 6.7063Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.033 10.5193L20.4749 7.55798V16.4419L16.033 13.4806"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default MeetingSVGComponent;
