import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { SendIcon } from './icons/SendIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { PaperClipIcon } from './icons/PaperClipIcon';
import { ChatMode } from '../types';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  chatMode: ChatMode;
}

const suggestionChips = {
    [ChatMode.COACH]: [
        "Review my resume for a product manager role",
        "Give me STAR method interview questions",
        "How do I negotiate a higher salary?",
    ],
    [ChatMode.JOB_FINDER]: [
        "Find remote software engineer jobs",
        "Marketing roles in New York for graduates",
        "Data analyst positions with 2+ years experience",
    ],
    [ChatMode.RESUME_ANALYZER]: [
        "Here is my resume, please analyze it.",
        "Critique the summary section of my resume.",
        "How can I better tailor my resume for a startup?",
    ],
    [ChatMode.INTERVIEW_PRACTICE]: [
        "I'm practicing for a Junior Web Developer role.",
        "Ask me some behavioral questions.",
        "Let's practice for a data science interview.",
    ],
    [ChatMode.VIDEO_SUMMARY]: [
        "Create a 30-second video about effective communication",
        "Generate a video explaining the basics of blockchain",
        "Summarize the industrial revolution in a short video",
    ]
};

const placeholders = {
    [ChatMode.COACH]: "Ask for career advice...",
    [ChatMode.JOB_FINDER]: "Describe the job you're looking for...",
    [ChatMode.RESUME_ANALYZER]: "Paste resume text or upload a .txt file...",
    [ChatMode.INTERVIEW_PRACTICE]: "Tell me what role you're practicing for...",
    [ChatMode.VIDEO_SUMMARY]: "Enter a topic for your video summary...",
}

// Fix: Cast window to `any` to access non-standard browser APIs and rename constant to avoid type conflicts.
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognitionAPI;

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, chatMode }) => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  // Fix: Use `any` for the ref type since SpeechRecognition types are not standard and the constant was renamed.
  const recognitionRef = useRef<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/plain') {
      alert('Please upload a plain text file (.txt). For other formats like PDF or DOCX, please copy and paste the content.');
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const fileContent = e.target?.result as string;
      if (fileContent) {
        onSendMessage(fileContent);
      }
    };
    reader.onerror = (e) => {
        console.error("Error reading file:", e);
        alert("Sorry, there was an error reading the file.");
    }
    reader.readAsText(file);
    
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prevText => prevText ? `${prevText} ${transcript}` : transcript);
    };
    
    recognition.start();
    recognitionRef.current = recognition;
  };

  const handleSubmit = () => {
    if (text.trim() && !isLoading) {
      onSendMessage(text);
      setText('');
    }
  };
  
  const handleSuggestionClick = (suggestion: string) => {
    if (!isLoading) {
        onSendMessage(suggestion);
    }
  }

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-4 md:p-6 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      <div className="max-w-4xl mx-auto">
        {!isLoading && (
            <div className="flex flex-wrap gap-2 mb-3">
                {suggestionChips[chatMode].map((suggestion, index) => (
                    <button 
                        key={index} 
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors duration-200"
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        )}
        <div className="flex items-center p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 focus-within:ring-2 focus-within:ring-indigo-500">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholders[chatMode]}
            className="flex-1 w-full p-2 bg-transparent border-none resize-none focus:outline-none placeholder-gray-500 dark:placeholder-gray-400"
            rows={1}
            disabled={isLoading}
            style={{ maxHeight: '120px' }}
          />
          {chatMode === ChatMode.RESUME_ANALYZER && (
            <>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                className="hidden"
                accept=".txt"
              />
              <button
                onClick={handleUploadClick}
                disabled={isLoading}
                className="ml-2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                aria-label="Upload resume file"
              >
                <PaperClipIcon className="w-5 h-5" />
              </button>
            </>
          )}
          {isSpeechRecognitionSupported && (
             <button
                onClick={handleToggleRecording}
                disabled={isLoading}
                className={`ml-2 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400'}`}
                aria-label={isRecording ? 'Stop recording' : 'Start recording'}
             >
                <MicrophoneIcon className="w-5 h-5" />
             </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim()}
            className="ml-2 p-2 rounded-full text-white bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-center text-gray-500 mt-2">AI can make mistakes. Consider checking important information.</p>
      </div>
    </div>
  );
};