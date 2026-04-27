import * as React from "react";
const FeatherSVGComponent = ({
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
      d="M17.1035 6.61487L2.85352 20.8649"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.5729 17.6455C13.4323 17.7859 13.2419 17.8648 13.0432 17.8649H5.85352V10.6752C5.85361 10.4766 5.9325 10.2861 6.07289 10.1455L12.641 3.65239C13.6256 2.66778 14.9611 2.11462 16.3535 2.11462C17.043 2.11462 17.7257 2.25043 18.3627 2.51428C18.9997 2.77813 19.5785 3.16486 20.066 3.65239C20.5535 4.13992 20.9403 4.71871 21.2041 5.3557C21.468 5.99269 21.6038 6.67542 21.6038 7.36489C21.6038 8.05437 21.468 8.73709 21.2041 9.37408C20.9403 10.0111 20.5535 10.5899 20.066 11.0774L13.5729 17.6455Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.3535 5.91357V13.3648"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.6035 11.1149H20.0285"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default FeatherSVGComponent;
