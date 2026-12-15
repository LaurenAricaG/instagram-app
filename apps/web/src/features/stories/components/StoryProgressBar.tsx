interface StoryProgressBarProps {
  total: number;
  currentIndex: number;
  progressPercent: number;
}

/**
 * Barra superior segmentada estilo Instagram Stories.
 */
export function StoryProgressBar({
  total,
  currentIndex,
  progressPercent,
}: StoryProgressBarProps) {
  return (
    <div className="flex items-center gap-1.5 w-full">
      {Array.from({ length: total }).map((_, index) => {
        const width =
          index < currentIndex
            ? 100
            : index === currentIndex
              ? progressPercent
              : 0;

        return (
          <div
            key={index}
            className="h-0.5 flex-1 rounded-full bg-white/30 overflow-hidden"
          >
            <div
              className="h-full bg-white transition-[width] duration-75 ease-linear"
              style={{ width: `${width}%` }}
            />
          </div>
        );
      })}
    </div>
  );
}
