import React from 'react';
import { Message, Role } from '../types';
import { UserIcon } from './icons/UserIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
    </div>
);

const renderMarkdown = (text: string): React.ReactNode[] => {
    const elements: React.ReactNode[] = [];
    const lines = text.split('\n');
    let listItems: string[] = [];
    let keyIndex = 0;

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(
                <ul key={`ul-${keyIndex++}`} className="list-disc pl-5 space-y-1">
                    {listItems.map((item, idx) => {
                        const boldedItem = item.split('**').map((part, partIndex) => 
                            partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part
                        );
                        return <li key={idx}>{boldedItem}</li>
                    })}
                </ul>
            );
            listItems = [];
        }
    };

    lines.forEach(line => {
        const trimmedLine = line.trim();
        const isListItem = trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ');

        if (isListItem) {
            listItems.push(trimmedLine.substring(2));
        } else {
            flushList(); // End any existing list
            if (trimmedLine.length > 0) {
                const boldedLine = trimmedLine.split('**').map((part, partIndex) => 
                    partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part
                );
                elements.push(<p key={`p-${keyIndex++}`}>{boldedLine}</p>);
            }
        }
    });

    flushList(); // Flush any remaining list items at the end

    return elements;
};


export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading = false }) => {
  const isModel = message.role === Role.MODEL;
  const part = message.parts[0];
  
  const containerClass = isModel ? 'justify-start' : 'justify-end';
  const bubbleClass = isModel
    ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    : 'bg-indigo-500 text-white';
  const icon = isModel ? (
    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white flex-shrink-0">
        <SparklesIcon className="w-5 h-5" />
    </div>
  ) : (
    <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 flex-shrink-0">
        <UserIcon className="w-5 h-5" />
    </div>
  );
  
  const orderClass = isModel ? 'order-1' : 'order-2';
  const iconOrderClass = isModel ? 'order-0 mr-3' : 'order-2 ml-3';

  return (
    <div className={`flex items-start mb-6 ${containerClass}`}>
      <div className={`${iconOrderClass}`}>
          {icon}
      </div>
      <div className={`flex flex-col max-w-2xl ${orderClass}`}>
        <div className={`px-4 py-3 rounded-lg shadow-sm ${bubbleClass}`}>
          {isLoading && !part?.text && !part?.videoUrl ? (
            <TypingIndicator />
           ) : part?.videoUrl ? (
            <div className="space-y-2">
                <p className="text-sm font-semibold">Here is your generated video:</p>
                <video src={part.videoUrl} controls className="max-w-full rounded-md w-full" />
            </div>
           ) : (
            <div className="text-sm space-y-2">{renderMarkdown(part?.text || '')}</div>
           )}
        </div>
      </div>
    </div>
  );
};