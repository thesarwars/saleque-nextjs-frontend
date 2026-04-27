import * as React from "react";
const VideoPlaySVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M15 10.8325L10.5 7.83252V13.8325L15 10.8325Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.25 4.83252H3.75C3.33579 4.83252 3 5.16831 3 5.58252V16.0825C3 16.4967 3.33579 16.8325 3.75 16.8325H20.25C20.6642 16.8325 21 16.4967 21 16.0825V5.58252C21 5.16831 20.6642 4.83252 20.25 4.83252Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3 19.8325H21"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default VideoPlaySVGComponent;
