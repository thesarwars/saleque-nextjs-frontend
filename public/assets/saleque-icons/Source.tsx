import * as React from "react";
const SourceSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle
      cx={7.55469}
      cy={5.03955}
      r={2.78809}
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <circle
      cx={7.69727}
      cy={18.9607}
      r={2.78809}
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <circle
      cx={16.4453}
      cy={8.87012}
      r={2.78809}
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <path
      d="M7.42871 7.79907V15.7935C7.42871 16.0268 7.84897 16.0937 7.95663 15.8867C10.1132 11.74 14.7602 16.9809 16.1474 11.4579"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
  </svg>
);
export default SourceSVGComponent;
