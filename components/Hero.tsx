
import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface HeroProps {
  onNext: () => void;
  isInfluencer?: boolean;
}

const Hero: React.FC<HeroProps> = ({ onNext, isInfluencer }) => {
  // Using local hero image (Option 1)
  const heroImageUrl = "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/hero1_unj9om.png";

  return (
    <div className="flex flex-col items-center text-center space-y-10 py-6">
      {/* Top Image Section */}
      <div className="w-full rounded-2xl overflow-hidden shadow-xl border border-gray-100 bg-white ring-1 ring-gray-100 min-h-[100px] flex items-center justify-center">
        <img 
          src={heroImageUrl} 
          alt="Chance Givers Campaign" 
          className="w-full h-auto block object-cover"
          onError={(e) => {
            // Fallback to a styled div if local image is missing
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            if (target.parentElement) {
              target.parentElement.classList.add('bg-gradient-to-r', 'from-blue-600', 'to-indigo-700', 'py-12');
              const text = document.createElement('div');
              text.className = 'text-white font-bold text-xl px-6';
              text.innerText = "Chance Givers - המקום לתת בו צ'אנס";
              target.parentElement.appendChild(text);
            }
          }}
        />
      </div>

      <div className="space-y-6 max-w-lg">
        <div className="flex flex-col items-center gap-2">
          {isInfluencer && (
            <span className="bg-orange-100 text-orange-700 text-xl px-3 py-1 rounded-full border border-orange-200 shadow-sm" title="מצב משפיען פעיל">
              🤖
            </span>
          )}
          <p className="text-2xl font-bold text-blue-900">
            הי, אני הבוט שלך - "Chance Givers"
          </p>
        </div>
        <p className="text-lg leading-relaxed text-gray-700">
          אני כאן כדי לכתוב יחד איתך פוסט לינקדאין{isInfluencer ? ' מתוזמן' : ''}<br />
          על הרגע שבו קיבלת את הצ׳אנס הראשון שלך...
          <br /><br />
          אני אשאל אותך כמה שאלות קצרות, ואת.ה תענה.י במילים שלך.<br />
          בסוף אחבר את הכול לפוסט מדויק, אישי ובגובה העיניים שיהיה מוכן לפרסום.
        </p>
        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
          <p className="text-lg font-bold text-blue-600">
            מוכן.ה? נתחיל מלהכניס פרטים אישיים.
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        className="group relative inline-flex items-center justify-center px-12 py-5 font-bold text-white transition-all duration-200 bg-blue-600 rounded-2xl hover:bg-blue-700 active:scale-95 shadow-xl shadow-blue-200"
      >
        נתחיל!
        <ArrowLeft className="mr-3 transition-transform group-hover:-translate-x-1" size={24} />
      </button>
    </div>
  );
};

export default Hero;
