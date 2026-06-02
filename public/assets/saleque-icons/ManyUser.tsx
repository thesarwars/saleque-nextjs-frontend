import * as React from "react";
const ManyUserSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M7.24502 4.5C3.48366 4.5 3.01332 10.5 7.24491 10.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M15 7.5H14.25C14.25 8.74264 13.2426 9.75 12 9.75V10.5V11.25C14.0711 11.25 15.75 9.57107 15.75 7.5H15ZM12 10.5V9.75C10.7574 9.75 9.75 8.74264 9.75 7.5H9H8.25C8.25 9.57107 9.92893 11.25 12 11.25V10.5ZM9 7.5H9.75C9.75 6.25736 10.7574 5.25 12 5.25V4.5V3.75C9.92893 3.75 8.25 5.42893 8.25 7.5H9ZM12 4.5V5.25C13.2426 5.25 14.25 6.25736 14.25 7.5H15H15.75C15.75 5.42893 14.0711 3.75 12 3.75V4.5ZM9 13.5V14.25H15V13.5V12.75H9V13.5ZM15 19.5V18.75H9V19.5V20.25H15V19.5ZM9 19.5V18.75C7.75736 18.75 6.75 17.7426 6.75 16.5H6H5.25C5.25 18.5711 6.92893 20.25 9 20.25V19.5ZM18 16.5H17.25C17.25 17.7426 16.2426 18.75 15 18.75V19.5V20.25C17.0711 20.25 18.75 18.5711 18.75 16.5H18ZM15 13.5V14.25C16.2426 14.25 17.25 15.2574 17.25 16.5H18H18.75C18.75 14.4289 17.0711 12.75 15 12.75V13.5ZM9 13.5V12.75C6.92893 12.75 5.25 14.4289 5.25 16.5H6H6.75C6.75 15.2574 7.75736 14.25 9 14.25V13.5Z"
      fill={color || "currentColor"}
    />
    <path
      d="M16.755 4.5C20.5163 4.5 20.9867 10.5 16.7551 10.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M4.24502 13.0117C0.48366 13.0117 0.0133164 19.0117 4.24491 19.0117"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M19.755 13.0117C23.5163 13.0117 23.9867 19.0117 19.7551 19.0117"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default ManyUserSVGComponent;
