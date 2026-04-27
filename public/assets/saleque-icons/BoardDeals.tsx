import * as React from "react";
const BoardDealsSVGComponent = ({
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M4 8.44444C4 5.11084 4.02499 4 7.11111 4C10.1972 4 10.2222 5.11084 10.2222 8.44444C10.2222 11.778 10.2321 12.8889 7.11111 12.8889C3.99016 12.8889 4 11.778 4 8.44444Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.7778 6.22222C13.7778 4.55542 13.8028 4 16.8889 4C19.9751 4 20 4.55542 20 6.22222C20 7.88902 20.0099 8.44444 16.8889 8.44444C13.768 8.44444 13.7778 7.88902 13.7778 6.22222Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M4 17.7778C4 16.111 4.02499 15.5555 7.11111 15.5555C10.1972 15.5555 10.2222 16.111 10.2222 17.7778C10.2222 19.4446 10.2321 20 7.11111 20C3.99016 20 4 19.4446 4 17.7778Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.7778 15.5555C13.7778 12.2219 13.8028 11.1111 16.8889 11.1111C19.9751 11.1111 20 12.2219 20 15.5555C20 18.8891 20.0099 20 16.8889 20C13.768 20 13.7778 18.8891 13.7778 15.5555Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default BoardDealsSVGComponent;
