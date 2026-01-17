
import React, { useState, useEffect, useMemo } from 'react';
import { GamePair } from '../types';

interface Card {
  id: number;
  content: string;
  type: 'term' | 'match';
  pairId: number;
  imageUrl?: string;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  return array.map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
};

const GameView: React.FC<{ pairs: GamePair[] }> = ({ pairs }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<Card[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const gameCards: Card[] = [];
    pairs.forEach((pair, index) => {
      gameCards.push({ id: index * 2, content: pair.term, type: 'term', pairId: index, imageUrl: pair.imageUrl });
      gameCards.push({ id: index * 2 + 1, content: pair.match, type: 'match', pairId: index });
    });
    setCards(shuffleArray(gameCards));
    setSelected([]);
    setMatchedPairs([]);
    setIsCompleted(false);
  }, [pairs]);
  
  const handleCardClick = (card: Card) => {
    if (selected.length === 2 || matchedPairs.includes(card.pairId) || selected[0]?.id === card.id) {
      return;
    }
    const newSelected = [...selected, card];
    setSelected(newSelected);
  };

  useEffect(() => {
    if (selected.length === 2) {
      const [first, second] = selected;
      if (first.pairId === second.pairId && first.type !== second.type) {
        setMatchedPairs(prev => [...prev, first.pairId]);
        setSelected([]);
      } else {
        setTimeout(() => setSelected([]), 1000);
      }
    }
  }, [selected]);
  
  useEffect(() => {
      if(pairs.length > 0 && matchedPairs.length === pairs.length) {
          setIsCompleted(true);
      }
  }, [matchedPairs, pairs.length]);


  const getCardClass = (card: Card) => {
    const isSelected = selected.some(s => s.id === card.id);
    const isMatched = matchedPairs.includes(card.pairId);
    if(isMatched) return 'border-green-500 bg-green-900/50 scale-105';
    if(isSelected) return 'border-indigo-500 bg-indigo-900/50 scale-105';
    return 'border-gray-600 bg-gray-700 hover:border-indigo-500';
  };

  return (
    <div className="w-full flex flex-col items-center">
      <h2 className="text-2xl font-bold mb-6 text-white">Matching Game</h2>
      {isCompleted ? (
        <div className="text-center p-8 bg-green-900/50 rounded-lg">
            <h3 className="text-2xl font-bold text-green-300">Congratulations!</h3>
            <p className="text-green-200 mt-2">You've matched all the pairs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
            {cards.map(card => (
            <button
                key={card.id}
                onClick={() => handleCardClick(card)}
                className={`h-36 p-3 rounded-lg border-2 text-center flex flex-col items-center justify-center transition-all duration-300 ${getCardClass(card)}`}
                disabled={matchedPairs.includes(card.pairId)}
            >
                {card.imageUrl && card.type === 'term' && (
                    <img src={card.imageUrl} alt={card.content} className="w-12 h-12 object-cover rounded-md mb-2" />
                )}
                <span className="text-sm">{card.content}</span>
            </button>
            ))}
        </div>
      )}
    </div>
  );
};

export default GameView;
