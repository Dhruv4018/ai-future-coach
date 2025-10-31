
import React, { useState, useEffect, useCallback } from 'react';
import { Chat, GoogleGenAI } from '@google/genai';
import { Message, Role, ChatMode, MessagePart, JobFilters as JobFiltersType, ExperienceLevel, JobType } from './types';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { initChat, generateVideo } from './services/geminiService';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { JobFilters } from './components/JobFilters';

// Fix: Define AIStudio interface to resolve TypeScript error with window.aistudio declaration.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }
    interface Window {
        aistudio?: AIStudio;
    }
}

const App: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatMode, setChatMode] = useState<ChatMode>(ChatMode.COACH);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState({
    name: 'Alex Chen',
    role: 'Software Engineer',
    email: 'alex.chen@example.com',
  });
  const [isApiKeySelected, setIsApiKeySelected] = useState(false);
  const [jobFilters, setJobFilters] = useState<JobFiltersType>({
    location: '',
    experience: ExperienceLevel.ANY,
    jobType: JobType.ANY,
  });

  const initialMessages: { [key in ChatMode]: Message } = {
    [ChatMode.COACH]: {
      role: Role.MODEL,
      parts: [{ text: "Hello! I'm your AI Career Coach. How can I help you advance your career today? You can ask me for resume feedback, interview tips, or career path advice." }],
    },
    [ChatMode.JOB_FINDER]: {
      role: Role.MODEL,
      parts: [{ text: "I'm in Job Finder mode. Tell me what kind of role you're looking for, and use the filters above to narrow your search." }],
    },
    [ChatMode.RESUME_ANALYZER]: {
        role: Role.MODEL,
        parts: [{ text: "Welcome to the Resume Analyzer. Please paste the text of your resume below, and I'll provide a detailed analysis and constructive feedback." }],
    },
    [ChatMode.INTERVIEW_PRACTICE]: {
      role: Role.MODEL,
      parts: [{ text: "Welcome to Interview Practice. Tell me what role you're preparing for, and I'll start asking you common interview questions." }],
    },
    [ChatMode.VIDEO_SUMMARY]: {
        role: Role.MODEL,
        parts: [{ text: "Welcome to the Video Summarizer. Enter a topic or paste some text, and I will generate a short video summary for you. Note: Video generation can take a few minutes." }]
    }
  };

  useEffect(() => {
    const checkApiKey = async () => {
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
            setIsApiKeySelected(true);
        } else {
            setIsApiKeySelected(false);
        }
    };
    checkApiKey();
  }, []);

  useEffect(() => {
    if (chatMode === ChatMode.VIDEO_SUMMARY) {
        setMessages([initialMessages[chatMode]]);
        return;
    }
    try {
      const newChat = initChat(chatMode);
      setChat(newChat);
      setMessages([initialMessages[chatMode]]);
      setError(null);
    } catch (e) {
        if (e instanceof Error) {
            setError(`Failed to initialize AI service: ${e.message}. Please check your API key.`);
        } else {
            setError("An unknown error occurred during initialization.");
        }
    }
  }, [chatMode]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (isLoading || isVideoGenerating || !text.trim()) return;

    const userMessage: Message = { role: Role.USER, parts: [{ text }] };
    setMessages(prev => [...prev, userMessage]);
    setError(null);

    let promptToSend = text;

    if (chatMode === ChatMode.JOB_FINDER) {
      const { location, experience, jobType } = jobFilters;
      const filterParts: string[] = [];
      if (location.trim()) {
        filterParts.push(`location: "${location.trim()}"`);
      }
      if (experience !== ExperienceLevel.ANY) {
        filterParts.push(`experience level: "${experience}"`);
      }
      if (jobType !== JobType.ANY) {
        filterParts.push(`job type: "${jobType}"`);
      }
      if (filterParts.length > 0) {
        promptToSend = `${text} (Apply filters: ${filterParts.join(', ')})`;
      }
    }

    if (chatMode === ChatMode.VIDEO_SUMMARY) {
        setIsVideoGenerating(true);
        const placeholderMessage: Message = { role: Role.MODEL, parts: [{ text: 'Initializing video generation...' }] };
        setMessages(prev => [...prev, placeholderMessage]);

        try {
            const videoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const videoUrl = await generateVideo(videoAi, promptToSend, (status: string) => {
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.role === Role.MODEL) {
                        lastMessage.parts[0].text = `Generating video... ${status}. This may take a few minutes.`;
                    }
                    return newMessages;
                });
            });

            setMessages(prev => {
                const newMessages = [...prev];
                newMessages.pop(); // Remove placeholder
                return [...newMessages, { role: Role.MODEL, parts: [{ videoUrl }] }];
            });

        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            console.error('Error generating video:', e);
            setError(`Video generation failed: ${errorMessage}`);
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages.pop(); // Remove placeholder
                return [...newMessages, { role: Role.MODEL, parts: [{ text: `Sorry, video generation failed: ${errorMessage}` }] }];
            });
             if (errorMessage.includes("Requested entity was not found")) {
                setIsApiKeySelected(false);
            }
        } finally {
            setIsVideoGenerating(false);
        }
        return;
    }

    if (!chat) return;
    setIsLoading(true);

    try {
      const stream = await chat.sendMessageStream({ message: promptToSend });
      let modelResponse = '';
      
      setMessages(prev => [...prev, { role: Role.MODEL, parts: [{ text: '' }] }]);

      for await (const chunk of stream) {
        modelResponse += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          if(newMessages.length > 0 && newMessages[newMessages.length - 1].role === Role.MODEL) {
            newMessages[newMessages.length - 1].parts[0].text = modelResponse;
          }
          return newMessages;
        });
      }

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error('Error sending message:', e);
      const errorText = `Sorry, an error occurred: ${errorMessage}`;
      setError(`Sorry, I couldn't get a response. Error: ${errorMessage}`);
      setMessages(prev => {
        const newMessages = [...prev];
        if(newMessages.length > 0 && newMessages[newMessages.length - 1].role === Role.MODEL) {
          newMessages[newMessages.length - 1].parts[0].text = errorText;
          return newMessages;
        }
        return [...prev, { role: Role.MODEL, parts: [{ text: errorText }] }];
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isVideoGenerating, chat, chatMode, jobFilters]);
  
  const handleSelectApiKey = async () => {
    if (window.aistudio) {
        await window.aistudio.openSelectKey();
        // Fix: Per guidelines, assume key selection is successful to avoid race conditions.
        // The app will re-prompt if a subsequent API call fails.
        setIsApiKeySelected(true);
    }
  }

  const handleModeChange = (newMode: ChatMode) => {
    if (newMode !== chatMode) {
      setMessages([]);
      setChatMode(newMode);
    }
  };
  
  const handleProfileUpdate = (name: string, role: string, email: string) => {
    setUserProfile({ name, role, email });
  };
  
  const handleFilterChange = (newFilters: JobFiltersType) => {
      setJobFilters(newFilters);
  };

  return (
    <div className="flex h-screen font-sans bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
      <Sidebar 
        currentMode={chatMode} 
        onModeChange={handleModeChange}
        userProfile={userProfile}
        onProfileUpdate={handleProfileUpdate}
      />
      <main className="flex flex-col flex-1 h-screen">
        <header className="flex items-center justify-center p-4 border-b border-gray-200 dark:border-gray-700 shadow-sm">
          <SparklesIcon className="w-6 h-6 mr-2 text-indigo-500" />
          <h1 className="text-xl font-semibold">AI Career Coach</h1>
        </header>
        {chatMode === ChatMode.JOB_FINDER && (
            <JobFilters filters={jobFilters} onChange={handleFilterChange} />
        )}
        <ChatWindow messages={messages} isLoading={isLoading || isVideoGenerating} />
        {chatMode === ChatMode.VIDEO_SUMMARY && !isApiKeySelected && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-center bg-gray-50 dark:bg-gray-900">
                <h3 className="font-semibold mb-2">API Key Required for Video Generation</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 max-w-2xl mx-auto">
                    The Veo model requires you to select a personal API key. Your key will be used to generate videos. Please note that billing is associated with your Google Cloud project. 
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline ml-1">Learn more about billing.</a>
                </p>
                <button 
                    onClick={handleSelectApiKey}
                    className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600"
                >
                    Select API Key
                </button>
            </div>
        )}
        {error && <div className="p-4 text-center text-red-500 bg-red-100 dark:bg-red-900/50">{error}</div>}
        <ChatInput 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading || isVideoGenerating || (chatMode === ChatMode.VIDEO_SUMMARY && !isApiKeySelected)} 
            chatMode={chatMode} />
      </main>
    </div>
  );
};

export default App;