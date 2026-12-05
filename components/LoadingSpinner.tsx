import { FC } from "react";

interface LoadingSpinnerProps {
  fullScreen?: boolean;
}

const LoadingSpinner: FC<LoadingSpinnerProps> = ({ fullScreen = false }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 bg-[#F8FAFC] ${fullScreen ? 'h-screen' : ''}`}>
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-200 border-t-[#0D9488]" />
      <p className="text-xs font-medium text-slate-500">Loading CityResolve...</p>
    </div>
  );
};

export default LoadingSpinner;
