import * as React from "react";
const AddUserSVGComponent = ({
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
      d="M10.127 15.4563C6.283 15.4563 3 16.0373 3 18.3653C3 20.6933 6.263 21.2953 10.127 21.2953C13.972 21.2953 17.254 20.7133 17.254 18.3863C17.254 16.0593 13.992 15.4563 10.127 15.4563Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.1271 12.136C12.6501 12.136 14.6951 10.091 14.6951 7.568C14.6951 5.045 12.6501 3 10.1271 3C7.60509 3 5.56009 5.045 5.56009 7.568C5.55109 10.082 7.58109 12.127 10.0961 12.136H10.1271Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.4541 8.91919V12.9292"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.4999 10.9241H17.4099"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default AddUserSVGComponent;
