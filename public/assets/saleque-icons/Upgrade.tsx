import * as React from "react";
const UpgradeSVGComponent = ({ ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M14.755 0.48952C14.9838 0.244579 15.3474 0.1812 15.6456 0.334246C15.9437 0.48742 16.1039 0.820059 16.0382 1.1487L14.6632 8.02272L20.0665 10.0491C20.3008 10.1371 20.4761 10.3367 20.5333 10.5803C20.5903 10.824 20.5214 11.08 20.3507 11.263L9.8507 22.513C9.62192 22.7579 9.25829 22.8213 8.96008 22.6682C8.66202 22.5151 8.50177 22.1824 8.5675 21.8538L9.94152 14.9788L4.53918 12.9534C4.30487 12.8654 4.12958 12.6658 4.07238 12.4221C4.01538 12.1785 4.08426 11.9225 4.255 11.7395L14.755 0.48952Z"
      fill="url(#paint0_linear_2057_62529)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_2057_62529"
        x1={1.76255}
        y1={5.64514}
        x2={21.8418}
        y2={15.4826}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF5E15" />
        <stop offset={0.5} stopColor="#F42AA4" />
        <stop offset={1} stopColor="#576BFF" />
      </linearGradient>
    </defs>
  </svg>
);
export default UpgradeSVGComponent;
