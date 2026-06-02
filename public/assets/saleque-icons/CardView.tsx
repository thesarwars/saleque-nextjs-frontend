import * as React from "react";
const CardViewSVGComponent = ({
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
      d="M3 6.74658C3 4.12137 3.02811 3.24658 6.5 3.24658C9.97189 3.24658 10 4.12137 10 6.74658C10 9.37179 10.0111 10.2466 6.5 10.2466C2.98893 10.2466 3 9.37179 3 6.74658Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 6.74658C14 4.12137 14.0281 3.24658 17.5 3.24658C20.9719 3.24658 21 4.12137 21 6.74658C21 9.37179 21.0111 10.2466 17.5 10.2466C13.9889 10.2466 14 9.37179 14 6.74658Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 17.7466C3 15.1214 3.02811 14.2466 6.5 14.2466C9.97189 14.2466 10 15.1214 10 17.7466C10 20.3718 10.0111 21.2466 6.5 21.2466C2.98893 21.2466 3 20.3718 3 17.7466Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 17.7466C14 15.1214 14.0281 14.2466 17.5 14.2466C20.9719 14.2466 21 15.1214 21 17.7466C21 20.3718 21.0111 21.2466 17.5 21.2466C13.9889 21.2466 14 20.3718 14 17.7466Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default CardViewSVGComponent;
