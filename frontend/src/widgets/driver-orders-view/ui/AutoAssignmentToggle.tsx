"use client";

type AutoAssignmentToggleProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
};

export default function AutoAssignmentToggle({ enabled, onToggle }: AutoAssignmentToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-white">Автоназначение</span>
      <button
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-bg ${
          enabled ? 'bg-green-500' : 'bg-red-500'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-lg ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
