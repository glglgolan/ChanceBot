
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { QuestionnaireAnswers, UserDetails, FRAME_ASSETS } from "../types";

/**
 * The live URL for the Google Sheets integration via Apps Script.
 */
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxyr2q7z8Zdv3f3Jl-h5Z1isFyIUp0DFCLikSYQWHHzOxNGlkf-ZPH3cTYM3cckvIXy/exec';

/**
 * Helper to fetch a remote image and convert it to base64
 * This ensures the model actually sees the frame content instead of just a URL string.
 */
async function urlToBase64(url: string): Promise<{ data: string, mimeType: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({ data: base64String, mimeType: blob.type });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const generateLinkedInPost = async (
  userDetails: UserDetails,
  answers: QuestionnaireAnswers
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are a professional LinkedIn content writer. 
    Write a high-quality, witty, and engaging LinkedIn post in Hebrew based on the following details.
    
    CRITICAL INSTRUCTION: Output ONLY the final post text. 
    DO NOT include any introductory sentences like "Here is your post", "Here is a suggestion", or any conversational filler.
    Start the output directly with the first sentence of the post.

    Format:
    [Catchy summary of the story - e.g., How I turned from X to Y]
    השנה היא ${answers.year}, בדיוק ${answers.year}... בקושי היה לי נסיון ב...
    החלום שלי היה ${answers.goals}...
    ניסיתי ל.... 
    ואז פגשתי את ${answers.person} וזה שינה הכל...
    הוא/היא אמר/ה לי: "${answers.quote}"
    שבוע/יום/חודש אחר כך כבר נכנסתי לתפקיד ${answers.role}...
    בשנה הזו למדתי המון על ${answers.lessons}...
    
    הצלחתי, אבל בתכלס - מישהו פשוט נתן לי צ’אנס.
    
    [זה המקום לתייג את ${answers.person}]
    @place-il
    #PlaceIL #ChanceGivers
    
    Context Details:
    User Name: ${userDetails.firstName} ${userDetails.lastName}
    Goal: ${answers.goals}
    Key Person: ${answers.person}
    What they said: ${answers.quote}
    New Role: ${answers.role}
    Lessons learned: ${answers.lessons}
    Final summary thought: ${answers.summary}
    
    Requirements:
    - 6-10 lines total.
    - Personal, eye-level tone.
    - Creative yet strictly following the logic of the prompt.
    - Be gender-aware (Hebrew grammar).
    - Do not include hashtags unless they feel natural.
  `;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || "סליחה, לא הצלחתי לג'נרט את הפוסט. נסה שוב.";
};

export const combineImageWithFrame = async (
  userPhotoBase64: string,
  frameName: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const frameUrl = FRAME_ASSETS[frameName] || '';

  console.log(`[ImageGen] Starting processing for frame: ${frameName}`);
  
  let frameData;
  try {
    frameData = await urlToBase64(frameUrl);
    console.log(`[ImageGen] Successfully fetched frame from: ${frameUrl}`);
  } catch (e) {
    console.error("[ImageGen] Failed to fetch frame image from URL:", frameUrl, e);
    return userPhotoBase64;
  }

  const promptText = `
    Act as a professional graphic designer and photo editor.
    
    INPUTS:
    1. User Portrait: A photo of a person one or more.
    2. Campaign Frame: An image with a large white inner rectangular placeholder in the center.

    TASK:
    - Precisely fit the person into the inner white placeholder of the frame.
    - Center the person horizontally and vertically within that rectangle. so not remove its original background.
    - The person's face and shoulders should be the main focus.
    - If the user's photo aspect ratio doesn't perfectly match the placeholder, FILL any remaining empty space or black borders within that placeholder area with the solid background color: #141748.
    - Blend the portrait naturally so there are no harsh edges between the person and the #141748 background or the frame's edges.
    - The final result should look like a professional marketing asset where the person is seamlessly integrated into the frame.
    
    Output ONLY the final merged image. No text.
  `;

  console.log("[ImageGen] Prompt being sent to Gemini:", promptText);

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: userPhotoBase64.split(',')[1],
            }
          },
          {
            inlineData: {
              mimeType: frameData.mimeType,
              data: frameData.data,
            }
          },
          {
            text: promptText
          }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        console.log("[ImageGen] Success! Received generated image from Gemini.");
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("[ImageGen] Gemini API Error:", error);
  }

  console.warn("[ImageGen] No image data returned in parts. Returning original photo.");
  return userPhotoBase64;
};

export const logToDatabase = async (data: any) => {
  console.log("[DatabaseLog] Triggering row insertion attempt...");
  
  if (!GOOGLE_SCRIPT_URL) {
    console.error("[DatabaseLog] Configuration Error: Apps Script URL is missing.");
    return false;
  }

  const payload = {
    firstName: data.firstName || "",
    lastName: data.lastName || "",
    email: data.email || "",
    postText: data.post || "",
    hasImage: !!data.image
  };

  console.log("[DatabaseLog] Data payload prepared:", payload);

  try {
    console.log("[DatabaseLog] Dispatching fetch request to Google Apps Script...");
    
    // Using mode: 'no-cors' and 'text/plain' to ensure a "simple request"
    // that doesn't trigger CORS preflight, which often causes failures with Apps Script.
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      cache: 'no-cache',
      headers: {
        'Content-Type': 'text/plain', 
      },
      body: JSON.stringify(payload),
    });
    
    console.log("[DatabaseLog] SUCCESS: Fetch call completed (no-cors).");
    return true;
  } catch (error) {
    console.error("[DatabaseLog] ERROR: Fetch failed during transmission.", error);
    return false;
  }
};
