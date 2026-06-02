import * as React from "react";
const ListBulletSVGComponent = ({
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
    <circle cx={5} cy={7.5} r={1} fill={color || "currentColor"} />
    <circle cx={5} cy={12.25} r={1} fill={color || "currentColor"} />
    <circle cx={5} cy={17} r={1} fill={color || "currentColor"} />
    <path
      d="M8 7.25H19M8 12.25H19M8 17.25H19"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ListBulletSVGComponent;
