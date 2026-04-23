import * as React from "react";
const CommentSVGComponent = ({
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
      d="M4.23281 21.0734C4.12357 21.1653 3.99038 21.2241 3.84887 21.243C3.70737 21.2618 3.56343 21.2398 3.43397 21.1797C3.30451 21.1195 3.1949 21.0237 3.11803 20.9034C3.04116 20.7831 3.00021 20.6434 3 20.5006V5.50061C3 5.3017 3.07902 5.11093 3.21967 4.97028C3.36032 4.82963 3.55109 4.75061 3.75 4.75061H20.25C20.4489 4.75061 20.6397 4.82963 20.7803 4.97028C20.921 5.11093 21 5.3017 21 5.50061V17.5006C21 17.6995 20.921 17.8903 20.7803 18.0309C20.6397 18.1716 20.4489 18.2506 20.25 18.2506H7.5L4.23281 21.0734Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 10.0006H15"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 13.0006H15"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default CommentSVGComponent;
