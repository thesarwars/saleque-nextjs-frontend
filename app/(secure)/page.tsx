
import { PromptBox } from "@/components/modules/dashboard/PromptBox";
import AiStarSVGComponent from "@/public/assets/saleque-icons/AiStar";
import { AIInsights } from "@/components/modules/dashboard/AIInsights";
import { QuickActions } from "@/components/modules/dashboard/QuickActions";
import { TodaysReminders } from "@/components/modules/dashboard/TodaysReminders";

const DEFAULT_PROMPTS = [
  "Warm leads no reply 7d",
  "Follow-up email John Smith",
  "Call task top 5 prospects",
  "Weekly deal summary",
  "Find contacts in San Francisco",
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-164px)] px-6 py-10 bg-[#f9fafb] dark:bg-transparent transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-center gap-4 mb-10">
        <AiStarSVGComponent className="w-10 h-10" />
        <h1 className="text-4xl font-bold text-foreground">
          Hi Elegant! How can I help you today?
        </h1>
      </div>

      {/* Prompt Box + Chips */}
      <div className="w-full flex flex-col items-center gap-6 mb-10">
        <PromptBox />

        <div className="flex flex-wrap justify-center gap-3 max-w-[650px]">
          {DEFAULT_PROMPTS.map((prompt, index) => (
            <button
              key={index}
              className="px-4 py-2 bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg text-sm transition-all border border-transparent hover:border-border whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* AI Insights + Quick Actions — same width as prompt box */}
      <div className="w-full flex flex-col gap-8 items-center">
        <div className="w-full max-w-[782px]">
          <AIInsights />
        </div>
        <div className="w-full max-w-[782px]">
          <QuickActions />
        </div>
        <div className="w-full max-w-[782px]">
          <TodaysReminders />
        </div>
      </div>
    </div>
  );
}
