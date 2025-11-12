
import React, { useState } from 'react';
import { DesignOption, InspirationImage } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ImageIcon } from './icons/ImageIcon';
import { XCircleIcon } from './icons/XCircleIcon';


interface OptionCardProps {
  option: DesignOption;
  onRefineTextChange: (id: number, text: string) => void;
  onRefineImageChange: (id: number, image: InspirationImage | null) => void;
  onRefine: (id: number) => void;
  isRefining: boolean;
}

const OptionCard: React.FC<OptionCardProps> = ({ option, onRefineTextChange, onRefineImageChange, onRefine, isRefining }) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  
  const handleDownload = (targetWidth?: number) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = option.imageUrl;
    img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const aspectRatio = img.width / img.height;
        
        let finalWidth = targetWidth || img.width;
        // Ensure width is not greater than original width to avoid upscaling
        if (targetWidth && targetWidth > img.width) {
            finalWidth = img.width;
        }
        
        const finalHeight = finalWidth / aspectRatio;

        canvas.width = finalWidth;
        canvas.height = finalHeight;

        ctx.drawImage(img, 0, 0, finalWidth, finalHeight);

        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png', 0.95);
        link.download = `design_${option.id}_${targetWidth ? targetWidth + 'px' : '4k_original'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    setIsDownloadOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        onRefineImageChange(option.id, { base64: base64String, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-cyan-500/20 hover:ring-2 hover:ring-cyan-500/50">
      <div className="aspect-square bg-gray-700 flex items-center justify-center">
        <img src={option.imageUrl} alt={`Design Option ${option.id}`} className="w-full h-full object-cover" />
      </div>
      <div className="p-4 space-y-3">
        <p className="text-xs text-gray-400 italic line-clamp-2" title={option.prompt}>
          Prompt: {option.prompt.split('Option ' + option.id + ': ')[1] || option.prompt}
        </p>
        <div className="space-y-2">
          <label htmlFor={`refine-${option.id}`} className="text-sm font-medium text-gray-300">Bổ sung / Chỉnh sửa</label>
          <input
            id={`refine-${option.id}`}
            type="text"
            value={option.refinementText}
            onChange={(e) => onRefineTextChange(option.id, e.target.value)}
            placeholder="ví dụ: 'Thêm bộ lọc retro', 'Đổi màu sang xanh'"
            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition"
          />
          <div className="flex items-center gap-2">
            <label htmlFor={`refine-img-${option.id}`} className="flex-grow-0">
                <div className="p-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors duration-200 cursor-pointer" title="Tải ảnh tham khảo">
                    <ImageIcon className="w-5 h-5"/>
                </div>
            </label>
            <input id={`refine-img-${option.id}`} type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
            {option.refinementImage && (
                 <div className="relative group">
                    <img src={`data:${option.refinementImage.mimeType};base64,${option.refinementImage.base64}`} alt="Refinement preview" className="h-10 w-10 object-cover rounded-md" />
                    <button
                        onClick={() => onRefineImageChange(option.id, null)}
                        className="absolute top-0 right-0 -mt-1 -mr-1 bg-red-600 text-white rounded-full p-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove image"
                    >
                      <XCircleIcon />
                    </button>
                </div>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onRefine(option.id)}
            disabled={(!option.refinementText && !option.refinementImage) || isRefining}
            className="flex-1 flex items-center justify-center bg-gray-600 text-white font-semibold py-2 px-3 rounded-md hover:bg-gray-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SparklesIcon className="w-4 h-4 mr-2"/>
            {isRefining ? 'Đang sửa...' : 'Chỉnh sửa'}
          </button>
          <div className="relative">
            <button
              onClick={() => setIsDownloadOpen(prev => !prev)}
              className="p-2 bg-cyan-500 text-white rounded-md hover:bg-cyan-600 transition-colors duration-200"
              title="Tải xuống ảnh chất lượng 4K"
            >
              <DownloadIcon className="w-5 h-5"/>
            </button>
            {isDownloadOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-48 bg-gray-700 border border-gray-600 rounded-md shadow-lg z-10">
                <button onClick={() => handleDownload()} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-cyan-500/50">Chất lượng 4K (gốc)</button>
                <button onClick={() => handleDownload(1024)} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-cyan-500/50">Lớn (1024px)</button>
                <button onClick={() => handleDownload(512)} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-cyan-500/50">Vừa (512px)</button>
                <button onClick={() => handleDownload(256)} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-cyan-500/50">Nhỏ (256px)</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OptionCard;
