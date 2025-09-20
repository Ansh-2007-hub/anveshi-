import { GoogleGenAI, Type } from "@google/genai";
import type { QuizQuestion } from './types';

// --- Fallback Quiz Generation ---

// Helper function to shuffle an array
const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// A pool of potential dummy answers categorized by theme
const DUMMY_OPTIONS_POOL = {
  science: ["Photosynthesis", "Gravity", "Evaporation", "Condensation", "Atom", "Molecule", "Friction", "Velocity", "Ecosystem", "Pollination", "Habitat", "Nutrient"],
  math: ["Triangle", "Square", "Circle", "Rectangle", "Addition", "Subtraction", "Fraction", "Decimal", "Percentage", "Perimeter", "Area", "Volume"],
  history: ["Indus Valley", "Mauryan Empire", "Gupta Period", "Mughal Empire", "Ashoka", "Akbar", "Sultanate", "Colonization", "Independence", "Constitution", "Monarchy", "Republic"],
  geography: ["Mountain", "River", "Ocean", "Desert", "Plateau", "Island", "Continent", "Climate", "Monsoon", "Equator", "Hemisphere", "Peninsula"],
  english: ["Noun", "Verb", "Adjective", "Pronoun", "Simile", "Metaphor", "Alliteration", "Protagonist", "Antagonist", "Stanza", "Rhyme", "Prose"],
  civics: ["Democracy", "Constitution", "Parliament", "Judiciary", "Election", "Fundamental Rights", "Citizen", "Government", "Federalism", "Monarchy", "Dictatorship", "Republic"],
};

const createFallbackQuiz = (chapterName: string): QuizQuestion[] => {
  const categories = Object.keys(DUMMY_OPTIONS_POOL);
  const randomCategory = categories[Math.floor(Math.random() * categories.length)] as keyof typeof DUMMY_OPTIONS_POOL;
  const optionsPool = DUMMY_OPTIONS_POOL[randomCategory];

  return Array.from({ length: 10 }, (_, i) => {
    const shuffledOptions = shuffleArray(optionsPool);
    const questionOptions = shuffledOptions.slice(0, 4);

    return {
      question: `Sample Question ${i + 1} for '${chapterName}'`,
      options: questionOptions,
      correctAnswerIndex: Math.floor(Math.random() * 4),
    };
  });
};


// --- Gemini API Integration ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuiz = async (chapterName: string, subjectName: string, className: string): Promise<QuizQuestion[]> => {
  try {
    const prompt = `Generate a 10-question multiple-choice quiz for a ${className} student on the topic "${chapterName}" from the subject "${subjectName}". The questions should be simple, in English, and relevant to the NCERT curriculum for that grade. Each question must have exactly 4 options. Indicate the correct answer's 0-based index.`;

    const responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: {
              type: Type.STRING,
              description: "The quiz question."
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of 4 possible answers."
            },
            correctAnswerIndex: {
              type: Type.INTEGER,
              description: "The 0-based index of the correct answer in the options array."
            }
          },
          required: ["question", "options", "correctAnswerIndex"]
        }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const quizData = JSON.parse(jsonText);

    if (!Array.isArray(quizData) || quizData.length === 0 || !quizData[0].question || !quizData[0].options || quizData[0].options.length !== 4 || quizData[0].correctAnswerIndex === undefined) {
      throw new Error("Invalid quiz data structure from API");
    }
    
    return quizData.map((q: any) => ({
        ...q,
        correctAnswerIndex: Math.min(Math.max(0, q.correctAnswerIndex), 3)
    }));

  } catch (error) {
    console.error("AI quiz generation failed. Using fallback.", error);
    return createFallbackQuiz(chapterName);
  }
};