import { CheckCircle2, Circle } from "lucide-react";

interface Stage {
  id: number;
  label: string;
  completed: boolean;
}

interface ProgressIndicatorProps {
  stages: Stage[];
  currentStage: number;
  messageCount: number;
  recommendationReady: boolean;
}

export function ProgressIndicator({
  stages,
  currentStage,
  messageCount,
  recommendationReady,
}: ProgressIndicatorProps) {
  const progressPercentage = Math.min((messageCount / 14) * 100, 100);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Assessment Progress</span>
          <span className="text-sm text-gray-600">{Math.round(progressPercentage)}%</span>
        </div>
        <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              recommendationReady ? "bg-green-500" : "bg-blue-600"
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Stage indicators */}
      <div className="space-y-2">
        {stages.map((stage, idx) => {
          const isActive = idx === currentStage;
          const isCompleted = stage.completed;

          return (
            <div key={stage.id} className="flex items-center gap-3">
              <div className="relative">
                {isCompleted ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                ) : isActive ? (
                  <div className="w-6 h-6 rounded-full border-2 border-blue-600 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  </div>
                ) : (
                  <Circle className="w-6 h-6 text-gray-300" />
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive || isCompleted ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Message count */}
      <div className="pt-2 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          {messageCount} messages exchanged • {Math.ceil((messageCount / 2) * 2)} questions answered
        </p>
      </div>
    </div>
  );
}

