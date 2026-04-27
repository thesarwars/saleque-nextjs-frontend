import * as React from "react";
const SendSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M12.3817 11.9965H6.22754"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.19753 20.9662C3.14345 21.114 3.13595 21.2747 3.17605 21.4268C3.21615 21.5789 3.30192 21.7151 3.42181 21.817C3.54169 21.9188 3.68992 21.9815 3.84652 21.9965C4.00311 22.0115 4.16055 21.9781 4.29759 21.9009L20.4523 12.661C20.5726 12.5944 20.6728 12.4969 20.7426 12.3785C20.8124 12.2602 20.8492 12.1253 20.8492 11.9878C20.8492 11.8504 20.8124 11.7155 20.7426 11.5972C20.6728 11.4788 20.5726 11.3813 20.4523 11.3147L4.29759 2.09787C4.16096 2.02146 4.00426 1.98854 3.84843 2.00354C3.69259 2.01853 3.54504 2.0807 3.42548 2.18177C3.30592 2.28283 3.22004 2.41797 3.17931 2.56913C3.13858 2.72029 3.14493 2.88028 3.19753 3.02773L6.22751 11.9965L3.19753 20.9662Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default SendSVGComponent;
