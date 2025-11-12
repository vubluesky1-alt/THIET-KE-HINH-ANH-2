
import React from 'react';
import { DesignOption, InspirationImage } from '../types';
import OptionCard from './OptionCard';
import { SparklesIcon } from './icons/SparklesIcon';

interface OutputPanelProps {
  options: DesignOption[];
  isLoading: boolean;
  error: string | null;
  onRefineTextChange: (id: number, text: string) => void;
  onRefineImageChange: (id: number, image: InspirationImage | null) => void;
  onRefine: (id: number) => void;
  refiningId: number | null;
}

const LoadingSkeleton = () => (
    <div className="bg-gray-800 rounded-lg shadow-lg animate-pulse">
        <div className="aspect-square bg-gray-700 rounded-t-lg"></div>
        <div className="p-4 space-y-4">
            <div className="h-2 bg-gray-700 rounded w-3/4"></div>
            <div className="h-8 bg-gray-700 rounded w-full"></div>
            <div className="flex space-x-2">
                <div className="h-10 bg-gray-700 rounded flex-1"></div>
                <div className="h-10 w-10 bg-gray-700 rounded"></div>
            </div>
        </div>
    </div>
);

const OutputPanel: React.FC<OutputPanelProps> = ({ options, isLoading, error, onRefineTextChange, onRefineImageChange, onRefine, refiningId }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 5 }).map((_, i) => <LoadingSkeleton key={i} />)}
        </div>
      );
    }

    if (error) {
        return <div className="text-center text-red-400 bg-red-900/50 p-6 rounded-lg">{error}</div>;
    }

    if (options.length > 0) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {options.map(opt => (
                <OptionCard 
                    key={opt.id} 
                    option={opt}
                    onRefineTextChange={onRefineTextChange}
                    onRefineImageChange={onRefineImageChange}
                    onRefine={onRefine}
                    isRefining={refiningId === opt.id}
                />
            ))}
        </div>
      );
    }

    return (
        <div className="text-center text-gray-400 flex flex-col items-center justify-center h-full">
            <SparklesIcon className="w-16 h-16 text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold">Thiết kế của bạn sẽ xuất hiện ở đây</h3>
            <p className="max-w-md mt-2">Điền vào bản mô tả thiết kế bên trái và nhấp vào "Tạo" để điều kỳ diệu xảy ra!</p>
        </div>
    );
  };
  
  return (
    <div className="p-6 h-full overflow-y-auto">
        {renderContent()}
    </div>
  );
};

export default OutputPanel;
