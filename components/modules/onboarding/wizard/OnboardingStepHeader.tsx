interface OnboardingStepHeaderProps {
  title: string;
  description: string;
  emoji?: string;
}

const OnboardingStepHeader = ({
  title,
  description,
  emoji,
}: OnboardingStepHeaderProps) => {
  return (
    <div className="text-center space-y-2">
      {emoji && (
        <span className="text-3xl block mb-1">{emoji}</span>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
        {title}
      </h1>
      <p className="text-sm text-white/50 font-medium max-w-md mx-auto">
        {description}
      </p>
    </div>
  );
};

export default OnboardingStepHeader;
