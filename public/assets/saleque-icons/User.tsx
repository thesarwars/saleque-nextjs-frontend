import * as React from "react";
const UserSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M12 9.5C14.2091 9.5 16 7.70914 16 5.5C16 3.29086 14.2091 1.5 12 1.5C9.79086 1.5 8 3.29086 8 5.5C8 7.70914 9.79086 9.5 12 9.5Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <path
      d="M20 17C20 19.485 20 21.5 12 21.5C4 21.5 4 19.485 4 17C4 14.515 7.582 12.5 12 12.5C16.418 12.5 20 14.515 20 17Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
  </svg>
);
export default UserSVGComponent;
