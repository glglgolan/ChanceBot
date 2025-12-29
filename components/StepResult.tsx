
import React, { useState, useEffect, useCallback } from 'react';
import { AppState } from '../types';
import { generateLinkedInPost, logToDatabase } from '../services/geminiService';
import { Linkedin, RefreshCw, RotateCcw, Share2, Loader2, Copy, Check, Info, Download, Image as ImageIcon, Clock } from 'lucide-react';

interface Props {
  state: AppState;
  onRestart: () => void;
}

const StepResult: React.FC<Props> = ({ state, onRestart }) => {
  const [postText, setPostText] = useState(state.generatedPost || '');
  const [isRewriting, setIsRewriting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageCopied, setImageCopied] = useState(false);

  const displayImage = state.selectedImage || state.userPhoto;

  const handleDownloadImage = () => {
    const imageUrl = displayImage;
    if (!imageUrl) return;
    
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `chance-givers-${state.userDetails.firstName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyImage = useCallback(async (silent = false) => {
    const imageUrl = displayImage;
    if (!imageUrl) return;

    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      // Check if ClipboardItem is supported (it's required for images)
      if (typeof ClipboardItem !== 'undefined') {
        const item = new ClipboardItem({ [blob.type]: blob });
        await navigator.clipboard.write([item]);
        
        if (!silent) {
          setImageCopied(true);
          setTimeout(() => setImageCopied(false), 2000);
        }
        console.log('Image copied to clipboard successfully');
      }
    } catch (err) {
      if (!silent) {
        console.error('Failed to copy image: ', err);
        // Fallback for browsers that don't support ClipboardItem for images or block auto-copy
        handleDownloadImage();
      } else {
        // Silent failure for auto-copy (expected due to browser security policies requiring gesture)
        console.warn('Auto-copy likely blocked by browser (requires user gesture):', err);
      }
    }
  }, [displayImage, state.userDetails.firstName]);

  // Attempt to copy image to clipboard on mount
  useEffect(() => {
    if (displayImage) {
      // Browsers often block clipboard writes without a direct user gesture.
      // However, we attempt it silently here to satisfy the requirement "when showing".
      handleCopyImage(true);
    }
  }, [displayImage, handleCopyImage]);

  const handleShare = async () => {
    console.log("[Share] User clicked 'Share on LinkedIn'.");
    
    // Note: Logging already happened in the questionnaire step to ensure capture.
    
    // 1. Explicitly copy image to clipboard on user gesture (highly reliable)
    if (displayImage) {
      await handleCopyImage(false);
    }

    // 2. Prep LinkedIn URL
    const textToShare = encodeURIComponent(postText);
    const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${textToShare}`;
    
    console.log("[Share] Redirecting to LinkedIn share URL...");
    window.open(shareUrl, '_blank');
  };

  const handleRewrite = async () => {
    setIsRewriting(true);
    try {
      const newPost = await generateLinkedInPost(state.userDetails, state.answers);
      setPostText(newPost);
      
      // Log rewritten post as well
      logToDatabase({
        firstName: state.userDetails.firstName,
        lastName: state.userDetails.lastName,
        email: state.userDetails.email,
        post: newPost,
        image: !!displayImage
      });
    } catch (error) {
      alert("שגיאה בשכתוב הפוסט");
    } finally {
      setIsRewriting(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(postText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12 animate-slideUp">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-blue-900">הפוסט שלך מוכן!</h2>
        <p className="text-gray-500 mt-2">כל מה שנשאר זה להפיץ את הבשורה</p>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        {displayImage && (
          <div className="w-full bg-gray-50 border-b flex flex-col items-center p-4 group">
            <div className="relative max-h-[300px] w-auto">
              <img 
                src={displayImage} 
                alt="Story Image" 
                className="max-h-[300px] w-auto rounded-xl shadow-md transition-transform group-hover:scale-[1.01]"
              />
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleCopyImage(false)}
                  className="bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm hover:bg-white text-blue-600 transition-all"
                  title="העתק תמונה"
                >
                  {imageCopied ? <Check size={18} /> : <ImageIcon size={18} />}
                </button>
                <button 
                  onClick={handleDownloadImage}
                  className="bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm hover:bg-white text-blue-600 transition-all"
                  title="הורד תמונה"
                >
                  <Download size={18} />
                </button>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-gray-400 font-medium italic">ניתן להעתיק או להוריד את התמונה בעזרת הכפתורים למעלה</p>
          </div>
        )}
        
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl uppercase">
              {state.userDetails.firstName[0]}
            </div>
            <div>
              <p className="font-bold text-gray-900">{state.userDetails.firstName} {state.userDetails.lastName}</p>
              <p className="text-xs text-gray-500">עכשיו • הצ’אנס הראשון שלי</p>
            </div>
          </div>

          <div className="relative">
            {isRewriting && (
              <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-xl">
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="animate-spin text-blue-600" size={32} />
                  <span className="text-sm font-bold text-blue-600">כותב מחדש...</span>
                </div>
              </div>
            )}
            <textarea
              className="w-full min-h-[250px] p-2 text-lg leading-relaxed text-gray-900 border-none outline-none resize-none focus:ring-0 bg-white transition-opacity"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              style={{ opacity: isRewriting ? 0.3 : 1 }}
            />
          </div>

          {/* Influencer Scheduling Notice */}
          {state.isInfluencer && (
            <div className="mt-6 p-5 bg-orange-50 rounded-2xl border border-orange-200 text-orange-900 flex gap-4 animate-fadeIn">
              <div className="mt-0.5 text-2xl">🤖</div>
              <div className="space-y-1">
                <p className="font-bold">שימו לב!</p>
                <p className="text-sm leading-relaxed">
                  לא לשכוח לתזמן את הפוסט ל <strong>5.1.26 בשעה 8:00</strong> באמצעות האימוג׳י של השעון באפליקציית לינקדאין.
                </p>
              </div>
            </div>
          )}

          {/* Instruction Box - Only shown if there is an image to paste */}
          {displayImage && (
            <div className="mt-6 p-5 bg-blue-50 rounded-2xl border border-blue-100 text-sm text-blue-800 leading-relaxed flex gap-4">
              <div className="mt-0.5">
                <div className="bg-blue-600 rounded-full p-1 text-white">
                  <Info size={16} />
                </div>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-base">איך מעלים את התמונה ללינקדאין?</p>
                <p>
                  לינקדאין לא מאפשרת להעלות תמונה באופן אוטומטי, לכן הכנו לך פתרון מהיר:
                </p>
                <ol className="list-decimal list-inside space-y-2 font-medium">
                  <li>לחצו על <strong>"שתף בלינקדאין"</strong>.</li>
                  <li>בחלון הפוסט שיפתח, פשוט לחצו <strong>הדבק (Ctrl+V)</strong> - התמונה כבר מחכה לכם בזיכרון!</li>
                  <li>תייגו את האנשים שנתנו לכם צ'אנס ופרסמו.</li>
                </ol>
              </div>
            </div>
          )}
          
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleRewrite}
              disabled={isRewriting}
              className="flex-1 flex items-center justify-center gap-2 py-4 border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all active:scale-95"
            >
              <RefreshCw size={18} className={isRewriting ? 'animate-spin' : ''} />
              נסח מחדש
            </button>
            
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
            >
              <Linkedin size={20} />
              שתף בלינקדאין
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-8">
        <button
          onClick={handleCopyText}
          className="flex items-center gap-2 text-gray-500 font-bold hover:text-blue-600 transition-colors py-2 px-4 rounded-lg hover:bg-white"
        >
          {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          העתק טקסט
        </button>
        <button
          onClick={onRestart}
          className="flex items-center gap-2 text-gray-500 font-bold hover:text-red-600 transition-colors py-2 px-4 rounded-lg hover:bg-white"
        >
          <RotateCcw size={18} />
          התחל מחדש
        </button>
      </div>
    </div>
  );
};

export default StepResult;
