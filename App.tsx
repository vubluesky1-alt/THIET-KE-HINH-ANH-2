
import React, { useState } from 'react';
import InputPanel from './components/InputPanel';
import OutputPanel from './components/OutputPanel';
import { DesignBrief, DesignOption, InspirationImage } from './types';
import { generateDesignOptions, refineImage } from './services/geminiService';

const initialBrief: DesignBrief = {
  brand: '',
  targetAudience: { age: '', gender: '', location: '' },
  designStyle: '',
  designType: '',
  designDetails2D: { type: '', size: '', shape: '' },
  designDetails3D: { 
    type: '', 
    length: '', 
    width: '', 
    height: '', 
    depth: '',
    components: {
        backdrop: false,
        standee: false,
        tvShelf: false,
        games: false,
        displayShelf: false,
        other: false,
    },
    otherComponents: '',
    shape: '' 
  },
  inspirationImages: [],
};

function App() {
  const [brief, setBrief] = useState<DesignBrief>(initialBrief);
  const [options, setOptions] = useState<DesignOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refiningId, setRefiningId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setOptions([]);
    try {
      const results = await generateDesignOptions(brief);
      const newOptions = results.map((res, index) => ({
        id: index + 1,
        imageUrl: res.imageUrl,
        prompt: res.prompt,
        refinementText: '',
        refinementImage: null,
      }));
      setOptions(newOptions);
    } catch (err) {
      console.error(err);
      setError('Không thể tạo thiết kế. Vui lòng kiểm tra API key và thử lại.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRefineTextChange = (id: number, text: string) => {
    setOptions(prev => prev.map(opt => opt.id === id ? { ...opt, refinementText: text } : opt));
  };

  const handleRefineImageChange = (id: number, image: InspirationImage | null) => {
    setOptions(prev => prev.map(opt => opt.id === id ? { ...opt, refinementImage: image } : opt));
  };

  const handleRefine = async (id: number) => {
    const optionToRefine = options.find(opt => opt.id === id);
    if (!optionToRefine || (!optionToRefine.refinementText && !optionToRefine.refinementImage)) return;

    setRefiningId(id);
    setError(null);

    try {
      // Convert data URL back to base64 and mimeType
      const [header, base64Data] = optionToRefine.imageUrl.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
      
      const refinedImageUrl = await refineImage(
        { base64: base64Data, mimeType }, 
        optionToRefine.refinementText,
        optionToRefine.refinementImage,
      );
      
      const newPrompt = `Đã chỉnh sửa từ bản gốc. Hướng dẫn: ${optionToRefine.refinementText || '(không có)'}${optionToRefine.refinementImage ? '. Đã sử dụng ảnh tham khảo.' : ''}`;

      setOptions(prev => prev.map(opt => 
        opt.id === id 
        ? { ...opt, imageUrl: refinedImageUrl, refinementText: '', refinementImage: null, prompt: newPrompt } 
        : opt
      ));

    } catch (err) {
      console.error(err);
      setError(`Không thể chỉnh sửa lựa chọn ${id}. Vui lòng thử lại.`);
    } finally {
      setRefiningId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          Thiết Kế Đồ Họa - AI Graphic Designer
        </h1>
      </header>
      <main className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 h-[calc(100vh-65px)]">
        <div className="lg:col-span-1 xl:col-span-1 border-r border-gray-700">
          <InputPanel
            brief={brief}
            setBrief={setBrief}
            onGenerate={handleGenerate}
            isLoading={isLoading}
          />
        </div>
        <div className="lg:col-span-1 xl:col-span-2">
          <OutputPanel
            options={options}
            isLoading={isLoading}
            error={error}
            onRefineTextChange={handleRefineTextChange}
            onRefineImageChange={handleRefineImageChange}
            onRefine={handleRefine}
            refiningId={refiningId}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
