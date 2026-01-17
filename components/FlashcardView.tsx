
import React, { useState } from 'react';
import { FlashCard } from '../types';

interface FlashcardViewProps {
  cards: FlashCard[];
}

const Flashcard: React.FC<{ card: FlashCard }> = ({ card }) => {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div className="w-full h-64 perspective-1000" onClick={() => setIsFlipped(!isFlipped)}>
            <div className={`relative w-full h-full transform-style-3d transition-transform duration-500 ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Front */}
                <div className="absolute w-full h-full backface-hidden bg-gray-700 rounded-lg p-6 flex flex-col items-center justify-center text-center border border-gray-600">
                    {card.imageUrl && <img src={card.imageUrl} alt={card.term} className="w-24 h-24 object-cover rounded-md mb-4"/>}
                    <h3 className="text-xl font-bold text-white">{card.term}</h3>
                </div>
                {/* Back */}
                <div className="absolute w-full h-full backface-hidden bg-indigo-900/50 rounded-lg p-6 flex items-center justify-center text-center border border-indigo-700 rotate-y-180">
                    <p className="text-gray-200">{card.definition}</p>
                </div>
            </div>
        </div>
    );
};

const FlashcardView: React.FC<FlashcardViewProps> = ({ cards }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const goToNext = () => setCurrentIndex(i => (i + 1) % cards.length);
    const goToPrev = () => setCurrentIndex(i => (i - 1 + cards.length) % cards.length);

    return (
        <div className="flex flex-col items-center w-full">
            <h2 className="text-2xl font-bold mb-6 text-white">Flash Cards</h2>
            <div className="w-full max-w-md">
                {cards.length > 0 && <Flashcard card={cards[currentIndex]} />}
            </div>
            <div className="mt-6 flex items-center justify-center gap-4">
                <button onClick={goToPrev} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md transition-colors">Prev</button>
                <span className="text-gray-400">{currentIndex + 1} / {cards.length}</span>
                <button onClick={goToNext} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md transition-colors">Next</button>
            </div>
        </div>
    );
};

export default FlashcardView;
