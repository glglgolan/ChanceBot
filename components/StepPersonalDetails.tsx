
import React, { useState } from 'react';
import { UserDetails } from '../types';

interface Props {
  details: UserDetails;
  onNext: (details: UserDetails) => void;
}

const StepPersonalDetails: React.FC<Props> = ({ details, onNext }) => {
  const [form, setForm] = useState(details);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.firstName && form.lastName && form.email) {
      onNext(form);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-blue-900">בואו נכיר</h2>
        <p className="text-gray-500 mt-2">הכניסו את הפרטים כדי שנוכל להתחיל</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">שם פרטי</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              placeholder="ישראל"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">שם משפחה</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              placeholder="ישראלי"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-gray-700">אימייל</label>
          <input
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="israel@gmail.com"
          />
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg active:scale-95"
        >
          המשך לשלב הבא
        </button>
      </form>
    </div>
  );
};

export default StepPersonalDetails;