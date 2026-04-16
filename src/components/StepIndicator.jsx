const STEPS = ['Items', 'People', 'Assign', 'Results'];

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  );
}

/** Horizontal compact indicator — shown on mobile only */
export function MobileStepIndicator({ currentStep }) {
  return (
    <div className="md:hidden bg-white border-b border-gray-200 px-4 py-2.5">
      <div className="flex items-center">
        {STEPS.map((label, index) => {
          const stepNum = index + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all
                  ${isCompleted ? 'bg-emerald-500 text-white' : ''}
                  ${isCurrent ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : ''}
                  ${!isCompleted && !isCurrent ? 'bg-gray-100 text-gray-400' : ''}
                `}>
                  {isCompleted ? <CheckIcon /> : stepNum}
                </div>
                <span className={`text-xs mt-0.5 font-medium
                  ${isCurrent ? 'text-indigo-600' : ''}
                  ${isCompleted ? 'text-emerald-600' : ''}
                  ${!isCompleted && !isCurrent ? 'text-gray-400' : ''}
                `}>{label}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 mb-4 transition-all
                  ${stepNum < currentStep ? 'bg-emerald-400' : 'bg-gray-200'}
                `} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Vertical sidebar indicator — shown on desktop only */
export default function StepIndicator({ currentStep }) {
  return (
    <aside className="hidden md:flex flex-col w-44 flex-shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] bg-white border-r border-gray-200 overflow-y-auto">
      <nav className="pt-10 px-6">
        {STEPS.map((label, index) => {
          const stepNum = index + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <div key={label}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 transition-all
                  ${isCompleted ? 'bg-emerald-500 text-white' : ''}
                  ${isCurrent ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : ''}
                  ${!isCompleted && !isCurrent ? 'bg-gray-100 text-gray-400' : ''}
                `}>
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : stepNum}
                </div>
                <span className={`text-sm font-medium transition-colors
                  ${isCurrent ? 'text-indigo-600' : ''}
                  ${isCompleted ? 'text-emerald-600' : ''}
                  ${!isCompleted && !isCurrent ? 'text-gray-400' : ''}
                `}>{label}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-0.5 h-8 ml-[15px] transition-all
                  ${stepNum < currentStep ? 'bg-emerald-400' : 'bg-gray-200'}
                `} />
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
