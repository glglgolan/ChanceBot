
import React, { useState } from 'react';
import { QuestionnaireAnswers, UserDetails } from '../types';
import { generateLinkedInPost, logToDatabase } from '../services/geminiService';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';

interface Props {
  userDetails: UserDetails;
  answers: QuestionnaireAnswers;
  onUpdateAnswers: (answers: QuestionnaireAnswers) => void;
  onUpdatePost: (post: string | null) => void;
  onNext: () => void;
  onBack: () => void;
}

const QUESTIONS = [
  { key: 'year', label: 'מה השנה ומה הייתה נקודת ההתחלה שלך?', placeholder: 'לדוגמה: 2014, סיימתי תואר...' },
  { key: 'goals', label: 'מה רצית לעשות באותו זמן - ומה עשית כדי להגיע לשם?', placeholder: 'למשל: מקצוע שרצית להיכנס אליו...' },
  { key: 'person', label: 'מי האדם שאיתו הייתה השיחה/פגישה ששינתה הכול ואיך נפגשתם?', placeholder: 'שם + תפקיד + איפה זה קרה' },
  { key: 'quote', label: 'מה הוא/היא אמר/ה לך ברגע ההוא?', placeholder: 'משפט אחד שמייצג את הפוטנציאל שראו בך' },
  { key: 'role', label: 'מה היה התפקיד שקפצת אליו בעקבות זה?', placeholder: 'תיאור קצר: "התחלתי לנהל ___"' },
  { key: 'lessons', label: 'מה למדת בשנה/תקופה ההיא? (עד 3 דברים)', placeholder: 'עבודת צוות, לקחת אחריות, ביטחון אישי...' },
  { key: 'summary', label: 'אם היית מסכמ/ת את כל זה במשפט אחד - מה הוא?', placeholder: 'משפט אמיתי, בגובה העיניים' },
];

const StepQuestionnaire: React.FC<Props> = ({
  userDetails,
  answers,
  onUpdateAnswers,
  onUpdatePost,
  onNext,
  onBack
}) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [localAnswers, setLocalAnswers] = useState(answers);
  const [isGenerating, setIsGenerating] = useState(false);

  const currentQ = QUESTIONS[currentQIndex];

  const handleNext = () => {
    if (currentQIndex < QUESTIONS.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      handleFinalGenerate();
    }
  };

  const handleFinalGenerate = async () => {
    onUpdateAnswers(localAnswers);
    setIsGenerating(true);
    try {
      const post = await generateLinkedInPost(userDetails, localAnswers);
      onUpdatePost(post);
      
      // TRIGGER DATABASE LOG IMMEDIATELY
      console.log("[Questionnaire] Post generated. Triggering automatic database log...");
      logToDatabase({
        firstName: userDetails.firstName,
        lastName: userDetails.lastName,
        email: userDetails.email,
        post: post,
        image: true // Flow reached this point, we assume participation is complete
      });

      onNext();
    } catch (error) {
      alert("שגיאה ביצירת הפוסט");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-blue-900">בואו נבנה את הסיפור שלך</h2>
        <p className="text-gray-500 mt-2">שאלה {currentQIndex + 1} מתוך {QUESTIONS.length}</p>
        <div className="w-full bg-gray-200 h-2 rounded-full mt-4 overflow-hidden">
          <div 
            className="bg-blue-600 h-full transition-all duration-300"
            style={{ width: `${((currentQIndex + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 min-h-[300px] flex flex-col">
        <div className="flex-1 space-y-6">
          <label className="text-xl font-bold text-gray-800 block text-right">
            {currentQ.label}
          </label>
          <textarea
            autoFocus
            className="w-full h-32 px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none text-lg"
            placeholder={currentQ.placeholder}
            value={(localAnswers as any)[currentQ.key]}
            onChange={(e) => setLocalAnswers({ ...localAnswers, [currentQ.key]: e.target.value })}
          />
        </div>

        <div className="mt-8 flex gap-4">
          {currentQIndex > 0 && (
            <button
              onClick={() => setCurrentQIndex(currentQIndex - 1)}
              className="px-6 py-4 border-2 border-gray-200 text-gray-500 font-bold rounded-xl hover:bg-gray-50 transition-all"
            >
              הקודם
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={isGenerating || !(localAnswers as any)[currentQ.key].trim()}
            className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <Loader2 className="animate-spin" size={20} />
            ) : currentQIndex === QUESTIONS.length - 1 ? (
              <>
                <Sparkles size={20} />
                ג’נרט לי פוסט לינקדאין!
              </>
            ) : (
              <>
                הבא
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepQuestionnaire;
