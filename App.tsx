
import React, { useState, useCallback, useEffect } from 'react';
import { LearnerProfile, LearningType, AppState, OutputType, FileHistoryItem } from './types';
import { adaptContent, generateFlashCards, generateQuiz, generateGame, generateImageForConcept } from './services/geminiService';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import OutputPanel from './components/OutputPanel';
import FileHistory from './components/FileHistory';
import { useAuth } from './hooks/useAuth';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    lessonContent: '',
    learnerProfile: LearnerProfile.ADHD,
    learningType: LearningType.LESSON,
    question: '',
    fileName: null
  });
  const [output, setOutput] = useState<OutputType | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user, signIn, signOut } = useAuth();
  const [fileHistory, setFileHistory] = useState<FileHistoryItem[]>([]);

  useEffect(() => {
    if (user) {
      const storedHistory = localStorage.getItem(`fileHistory_${user.id}`);
      if (storedHistory) {
        setFileHistory(JSON.parse(storedHistory));
      }
    } else {
      setFileHistory([]);
    }
  }, [user]);

  const addToFileHistory = (item: FileHistoryItem) => {
    if (user) {
      const newHistory = [item, ...fileHistory.filter(h => h.fileName !== item.fileName)].slice(0, 10);
      setFileHistory(newHistory);
      localStorage.setItem(`fileHistory_${user.id}`, JSON.stringify(newHistory));
    }
  };
  
  const handleGenerate = useCallback(async () => {
    if (!appState.lessonContent.trim()) {
      setError('Please provide some lesson content.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setOutput(null);

    try {
      if (user && appState.fileName) {
        addToFileHistory({ fileName: appState.fileName, content: appState.lessonContent });
      }

      let result: OutputType | null = null;
      switch (appState.learningType) {
        case LearningType.LESSON:
          result = { type: 'lesson', data: await adaptContent(appState.lessonContent, appState.learnerProfile, appState.question) };
          break;
        case LearningType.FLASHCARDS:
          const flashcards = await generateFlashCards(appState.lessonContent);
          for (let card of flashcards) {
            card.imageUrl = await generateImageForConcept(card.term);
          }
          result = { type: 'flashcards', data: flashcards };
          break;
        case LearningType.QUIZ:
          result = { type: 'quiz', data: await generateQuiz(appState.lessonContent) };
          break;
        case LearningType.GAME:
          const gamePairs = await generateGame(appState.lessonContent);
           for (let pair of gamePairs) {
             pair.imageUrl = await generateImageForConcept(pair.term);
           }
          result = { type: 'game', data: gamePairs };
          break;
      }
      setOutput(result);
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating the content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [appState, user]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header user={user} onSignIn={signIn} onSignOut={signOut} />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <InputPanel appState={appState} setAppState={setAppState} handleGenerate={handleGenerate} isLoading={isLoading} />
            {user && <FileHistory history={fileHistory} onSelect={(item) => setAppState(s => ({...s, lessonContent: item.content, fileName: item.fileName}))} />}
          </div>
          <div className="lg:col-span-8">
            <OutputPanel output={output} isLoading={isLoading} error={error} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
