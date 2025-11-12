
import React from 'react';
import { DesignBrief, DesignType } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { ImageIcon } from './icons/ImageIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface InputPanelProps {
  brief: DesignBrief;
  setBrief: React.Dispatch<React.SetStateAction<DesignBrief>>;
  onGenerate: () => void;
  isLoading: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({ brief, setBrief, onGenerate, isLoading }) => {

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const [section, field] = name.split('.');
    
    setBrief(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };
  
  const handleTopLevelChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBrief(prev => ({ ...prev, [name]: value }));
  }

  const handleDesignTypeChange = (type: DesignType) => {
    setBrief(prev => ({ ...prev, designType: type }));
  };

  const handleComponentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setBrief(prev => ({
        ...prev,
        designDetails3D: {
            ...prev.designDetails3D,
            components: {
                ...prev.designDetails3D.components,
                [name]: checked,
            }
        }
    }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const filePromises = Array.from(files).map((file: File) => {
        return new Promise<{ base64: string; mimeType: string }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve({ base64: base64String, mimeType: file.type });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });
  
      Promise.all(filePromises).then(newImages => {
        setBrief(prev => ({
          ...prev,
          inspirationImages: [...prev.inspirationImages, ...newImages]
        }));
      });
      e.target.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setBrief(prev => ({
        ...prev,
        inspirationImages: prev.inspirationImages.filter((_, index) => index !== indexToRemove)
    }));
  };

  const isFormValid = () => {
    if (!brief.brand || !brief.targetAudience.age || !brief.targetAudience.gender || !brief.targetAudience.location || !brief.designStyle || !brief.designType) {
      return false;
    }
    if (brief.designType === '2D' && (!brief.designDetails2D.type || !brief.designDetails2D.size || !brief.designDetails2D.shape)) {
      return false;
    }
    if (brief.designType === '3D') {
      const { type, length, width, height, depth, components, otherComponents, shape } = brief.designDetails3D;
      if (!type || !length || !width || !height || !depth || !shape) return false;
      const isAnyComponentSelected = Object.values(components).some(v => v);
      if (!isAnyComponentSelected) return false;
      if (components.other && !otherComponents) return false;
    }
    return true;
  };

  return (
    <div className="p-6 bg-gray-800 rounded-lg shadow-lg space-y-6 overflow-y-auto h-full">
      <h2 className="text-2xl font-bold text-cyan-400">Bản mô tả thiết kế</h2>
      
      {/* Brand */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Tên thương hiệu</label>
        <input type="text" name="brand" value={brief.brand} onChange={handleTopLevelChange} placeholder="ví dụ: 'Aura Cosmetics'" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
      </div>

      {/* Target Audience */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Đối tượng mục tiêu</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select name="targetAudience.age" value={brief.targetAudience.age} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn độ tuổi</option>
            <option value="13-17">13-17</option>
            <option value="18-25">18-25</option>
            <option value="26-35">26-35</option>
            <option value="36-50">36-50</option>
            <option value="50+">50+</option>
            <option value="Any">Mọi lứa tuổi</option>
          </select>
          <select name="targetAudience.gender" value={brief.targetAudience.gender} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn giới tính</option>
            <option value="Male">Nam</option>
            <option value="Female">Nữ</option>
            <option value="Any">Mọi giới tính</option>
          </select>
          <select name="targetAudience.location" value={brief.targetAudience.location} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn địa điểm</option>
            <option value="Urban">Thành thị</option>
            <option value="Rural">Nông thôn</option>
            <option value="Other">Khác</option>
          </select>
        </div>
      </div>
      
      {/* Design Style */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Phong cách thiết kế</label>
        <select name="designStyle" value={brief.designStyle} onChange={handleTopLevelChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn phong cách</option>
            <option value="Sketch">Bản phác thảo</option>
            <option value="Photography">Nhiếp ảnh</option>
            <option value="Retro">Cổ điển</option>
            <option value="Cinematic">Điện ảnh</option>
            <option value="Cartoon">Hoạt hình</option>
        </select>
      </div>
      
      {/* Design Type */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Loại thiết kế</label>
        <div className="flex space-x-2">
          <button onClick={() => handleDesignTypeChange('2D')} className={`flex-1 py-2 rounded-md transition ${brief.designType === '2D' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}>2D</button>
          <button onClick={() => handleDesignTypeChange('3D')} className={`flex-1 py-2 rounded-md transition ${brief.designType === '3D' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}>3D</button>
        </div>
      </div>
      
      {/* 2D/3D Details */}
      {brief.designType === '2D' && (
        <div className="p-4 bg-gray-700/50 rounded-lg space-y-4">
          <h3 className="font-semibold text-cyan-300">Chi tiết 2D</h3>
          <select name="designDetails2D.type" value={brief.designDetails2D.type} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn loại</option>
            <option value="KV">Key Visual (KV)</option>
            <option value="Flyer">Tờ rơi</option>
            <option value="Invitation">Thiệp mời</option>
          </select>
          <div className="grid grid-cols-2 gap-4">
            <select name="designDetails2D.size" value={brief.designDetails2D.size} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
                <option value="">Chọn kích thước</option>
                <option value="A3">A3</option>
                <option value="A4">A4</option>
                <option value="A5">A5</option>
                <option value="Facebook Post (1200x630px)">Bài đăng Facebook</option>
                <option value="Instagram Post (1080x1080px)">Bài đăng Instagram</option>
                <option value="Custom">Tùy chỉnh</option>
            </select>
            <select name="designDetails2D.shape" value={brief.designDetails2D.shape} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
                <option value="">Chọn hình dạng</option>
                <option value="Rectangle">Chữ nhật</option>
                <option value="Square">Vuông</option>
                <option value="Circle">Tròn</option>
                <option value="Diverse Shapes">Nhiều hình dạng</option>
                <option value="Custom">Tùy chỉnh</option>
            </select>
          </div>
        </div>
      )}
      {brief.designType === '3D' && (
        <div className="p-4 bg-gray-700/50 rounded-lg space-y-4">
          <h3 className="font-semibold text-cyan-300">Chi tiết 3D</h3>
          <select name="designDetails3D.type" value={brief.designDetails3D.type} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
            <option value="">Chọn loại</option>
            <option value="Booth">Gian hàng</option>
            <option value="Games">Trò chơi</option>
            <option value="Stage">Sân khấu</option>
            <option value="Photobooth">Khu chụp ảnh</option>
          </select>
          <div>
            <label className="text-sm font-medium text-gray-300">Kích thước (m)</label>
            <div className="grid grid-cols-2 gap-4 mt-1">
              <input type="number" name="designDetails3D.length" value={brief.designDetails3D.length} onChange={handleInputChange} placeholder="Dài" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
              <input type="number" name="designDetails3D.width" value={brief.designDetails3D.width} onChange={handleInputChange} placeholder="Ngang" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
              <input type="number" name="designDetails3D.height" value={brief.designDetails3D.height} onChange={handleInputChange} placeholder="Cao" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
              <input type="number" name="designDetails3D.depth" value={brief.designDetails3D.depth} onChange={handleInputChange} placeholder="Sâu" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
            </div>
          </div>
           <div>
              <label className="text-sm font-medium text-gray-300">Thành phần</label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {(Object.keys(brief.designDetails3D.components) as Array<keyof typeof brief.designDetails3D.components>).map((key) => (
                    <label key={key} className="flex items-center space-x-2 text-sm text-gray-200">
                        <input type="checkbox" name={key} checked={brief.designDetails3D.components[key]} onChange={handleComponentChange} className="form-checkbox h-4 w-4 bg-gray-600 border-gray-500 rounded text-cyan-500 focus:ring-cyan-600" />
                        <span>{ { backdrop: 'Backdrop', standee: 'Standee', tvShelf: 'Kệ TV', games: 'Games', displayShelf: 'Kệ trưng bày', other: 'Khác' }[key] }</span>
                    </label>
                ))}
              </div>
              {brief.designDetails3D.components.other && (
                <input type="text" name="designDetails3D.otherComponents" value={brief.designDetails3D.otherComponents} onChange={handleInputChange} placeholder="Mô tả thành phần khác" className="mt-2 w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition" />
              )}
           </div>
           <select name="designDetails3D.shape" value={brief.designDetails3D.shape} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition">
                <option value="">Chọn hình dạng</option>
                <option value="Rectangular">Chữ nhật</option>
                <option value="Curved">Cong</option>
                <option value="Circular">Tròn</option>
                <option value="L-shaped">Chữ L</option>
                <option value="Diverse Shapes">Nhiều hình dạng</option>
                <option value="Custom">Tùy chỉnh</option>
            </select>
        </div>
      )}

      {/* Inspiration Image */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Hình ảnh tham khảo (Tùy chọn)</label>
        <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full min-h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition p-4">
              <div className="flex flex-col items-center justify-center w-full">
                {brief.inspirationImages.length > 0 ? (
                    <div className="flex flex-wrap justify-center gap-2">
                        {brief.inspirationImages.map((image, index) => {
                            const imageUrl = `data:${image.mimeType};base64,${image.base64}`;
                            return (
                                <div key={index} className="relative group">
                                    <img src={imageUrl} alt={`Preview ${index}`} className="h-16 w-16 object-cover rounded-md" />
                                    <button
                                        onClick={(e) => { e.preventDefault(); handleRemoveImage(index); }}
                                        className="absolute top-0 right-0 -mt-1 -mr-1 bg-red-600 text-white rounded-full p-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="Remove image"
                                    >
                                      <XCircleIcon />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center">
                        <ImageIcon className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Nhấn để tải lên</span> hoặc kéo và thả</p>
                        <p className="text-xs text-gray-500">Tải lên nhiều ảnh (PNG, JPG, WEBP)</p>
                    </div>
                )}
              </div>
            </label>
            <input id="dropzone-file" type="file" multiple className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp"/>
        </div>
      </div>
      
      {/* Generate Button */}
      <button 
        onClick={onGenerate} 
        disabled={!isFormValid() || isLoading}
        className="w-full flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
      >
        <SparklesIcon className="w-5 h-5 mr-2" />
        {isLoading ? 'Đang tạo...' : 'Tạo 5 lựa chọn'}
      </button>
    </div>
  );
};

export default InputPanel;
