
import React, { useState } from 'react';
import { FRAMES, FRAME_ASSETS } from '../types';
import { combineImageWithFrame } from '../services/geminiService';
import { Camera, Upload, LayoutGrid, Check, Loader2, RefreshCcw } from 'lucide-react';

interface Props {
  userPhoto: string | null;
  selectedFrame: string;
  generatedImages: string[];
  selectedImage: string | null;
  onUpdatePhoto: (photo: string | null) => void;
  onUpdateFrame: (frame: string) => void;
  onAddGeneratedImage: (image: string) => void;
  onResetGeneratedImages: () => void;
  onSelectImage: (image: string) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepImageProcessing: React.FC<Props> = ({
  userPhoto,
  selectedFrame,
  generatedImages,
  selectedImage,
  onUpdatePhoto,
  onUpdateFrame,
  onAddGeneratedImage,
  onResetGeneratedImages,
  onSelectImage,
  onNext,
  onBack
}) => {
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdatePhoto(reader.result as string);
        onResetGeneratedImages();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!userPhoto) return;
    setLoading(true);
    try {
      const result = await combineImageWithFrame(userPhoto, selectedFrame);
      onAddGeneratedImage(result);
    } catch (error) {
      console.error(error);
      alert("שגיאה בג'ינרוט התמונה. אנא ודאו שהעליתם תמונה תקינה.");
    } finally {
      setLoading(false);
    }
  };

  const hasOptions = generatedImages.length > 0;
  const canRegenerate = generatedImages.length < 3;

  return (
    <div className="space-y-8 pb-10">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-blue-900">סידור תמונה לפוסט</h2>
        <p className="text-gray-500 mt-2">העלו תמונה מהעבר ובחרו מסגרת מעוצבת</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-8">
        {!hasOptions ? (
          <div className="space-y-8">
            <div className="flex flex-col items-center">
              {userPhoto ? (
                <div className="relative w-56 h-56 rounded-3xl overflow-hidden shadow-lg group border-4 border-white ring-1 ring-gray-100">
                  <img src={userPhoto} alt="User" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => onUpdatePhoto(null)}
                    className="absolute inset-0 bg-black/50 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Upload size={24} />
                    <span className="font-bold text-sm mt-2">החלף תמונה</span>
                  </button>
                </div>
              ) : (
                <label className="w-56 h-56 border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group">
                  <div className="bg-blue-50 p-4 rounded-full mb-3 group-hover:bg-blue-100 transition-colors">
                    <Upload className="text-blue-500" size={32} />
                  </div>
                  <span className="text-sm font-bold text-gray-500 group-hover:text-blue-600">לחצו להעלאת תמונה</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <LayoutGrid size={20} className="text-blue-600" />
                  בחירת מסגרת
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {FRAMES.map((f) => (
                  <button
                    key={f}
                    onClick={() => onUpdateFrame(f)}
                    className={`group relative aspect-square rounded-2xl border-2 transition-all overflow-hidden p-1 ${selectedFrame === f ? 'border-blue-600 bg-blue-50 shadow-md ring-4 ring-blue-100' : 'border-gray-100 hover:border-blue-200 bg-gray-50'}`}
                  >
                    <div className="w-full h-full relative rounded-xl overflow-hidden bg-white">
                      <img 
                        src={FRAME_ASSETS[f]} 
                        alt={f} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `https://placehold.co/200x200/f8fafc/64748b?text=${f}`;
                        }}
                      />
                    </div>
                    
                    <div className={`absolute bottom-0 left-0 right-0 py-1 text-center transition-colors ${selectedFrame === f ? 'bg-blue-600' : 'bg-gray-100 group-hover:bg-blue-50'}`}>
                      <span className={`text-[11px] font-black uppercase tracking-widest ${selectedFrame === f ? 'text-white' : 'text-gray-400'}`}>
                        {f}
                      </span>
                    </div>

                    {selectedFrame === f && (
                      <div className="absolute top-2 left-2 bg-blue-600 rounded-full p-1 text-white shadow-sm ring-2 ring-white z-10">
                        <Check size={12} strokeWidth={4} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!userPhoto || loading}
              className="w-full py-5 bg-blue-600 text-white font-bold text-lg rounded-2xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  מעבד תמונה...
                </>
              ) : (
                <>
                  <Camera size={24} />
                  צור תמונה מעוצבת
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-blue-900">בחרו את התמונה הטובה ביותר</h3>
              <p className="text-xs text-gray-400">ניתן לג'נרט עד 3 אפשרויות (נותרו: {3 - generatedImages.length})</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Featured Selected Image */}
              <div className="relative mx-auto w-full max-w-sm aspect-square rounded-[2rem] overflow-hidden shadow-2xl border-8 border-white bg-gray-50 ring-1 ring-gray-100">
                <img src={selectedImage || ''} alt="Selected Option" className="w-full h-full object-contain" />
              </div>

              {/* Selection Options */}
              <div className="flex justify-center gap-4">
                {generatedImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSelectImage(img)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === img ? 'border-blue-600 ring-4 ring-blue-100' : 'border-gray-200 opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                    {selectedImage === img && (
                      <div className="absolute inset-0 bg-blue-600/10 flex items-center justify-center">
                        <Check className="text-blue-600" size={24} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                ))}
                
                {canRegenerate && (
                  <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center hover:bg-blue-50 hover:border-blue-400 transition-all text-gray-400 hover:text-blue-600"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={24} />
                    ) : (
                      <>
                        <RefreshCcw size={20} />
                        <span className="text-[10px] mt-1 font-bold">עוד אחת</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onResetGeneratedImages}
                className="flex-1 py-4 border-2 border-blue-600 text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-colors active:scale-95"
              >
                התחל מחדש
              </button>
              <button
                onClick={onNext}
                className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg active:scale-95"
              >
                מעולה, בואו נמשיך!
              </button>
            </div>
          </div>
        )}

        {!hasOptions && (
          <div className="pt-4 border-t border-gray-50">
            <button
              onClick={onNext}
              className="w-full text-center text-gray-400 font-bold hover:text-blue-500 transition-colors text-sm py-2"
            >
              דלגו על השלב הזה והמשיכו לשאלון
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StepImageProcessing;
