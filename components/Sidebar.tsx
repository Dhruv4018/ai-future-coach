import React, { useState, useEffect } from 'react';
import { UserIcon } from './icons/UserIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { PencilIcon } from './icons/PencilIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { FilmIcon } from './icons/FilmIcon';
import { ChatMode } from '../types';

interface SidebarProps {
    currentMode: ChatMode;
    onModeChange: (mode: ChatMode) => void;
    userProfile: { name: string; role: string; email: string; };
    onProfileUpdate: (name: string, role: string, email: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeChange, userProfile, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(userProfile.name);
    const [editedRole, setEditedRole] = useState(userProfile.role);
    const [editedEmail, setEditedEmail] = useState(userProfile.email);

    useEffect(() => {
        setEditedName(userProfile.name);
        setEditedRole(userProfile.role);
        setEditedEmail(userProfile.email);
    }, [userProfile]);

    const handleSave = () => {
        onProfileUpdate(editedName, editedRole, editedEmail);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedName(userProfile.name);
        setEditedRole(userProfile.role);
        setEditedEmail(userProfile.email);
        setIsEditing(false);
    };

    const getLinkClass = (mode: ChatMode) => {
        const baseClass = "flex items-center p-2 text-sm text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200 w-full text-left";
        if (mode === currentMode) {
            return `${baseClass} bg-indigo-100 dark:bg-indigo-900/50 font-semibold`;
        }
        return `${baseClass} hover:bg-gray-200 dark:hover:bg-gray-700`;
    };

    return (
        <aside className="hidden md:flex flex-col w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-700">
                 <SparklesIcon className="w-8 h-8 text-indigo-500" />
                 <span className="ml-2 text-lg font-bold">Career Coach</span>
            </div>
            <div className="flex flex-col flex-1 p-4">
                 <div className="p-2 mb-4">
                    <div className="flex items-center">
                        <img src="https://picsum.photos/40/40" alt="User Avatar" className="w-10 h-10 rounded-full mr-3 flex-shrink-0" />
                        {isEditing ? (
                        <div className="flex-1">
                            <input 
                                type="text" 
                                value={editedName} 
                                onChange={(e) => setEditedName(e.target.value)}
                                className="w-full bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <input 
                                type="text" 
                                value={editedRole} 
                                onChange={(e) => setEditedRole(e.target.value)}
                                className="w-full bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-xs mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <input 
                                type="email" 
                                value={editedEmail} 
                                onChange={(e) => setEditedEmail(e.target.value)}
                                className="w-full bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-xs mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <div className="flex space-x-2 mt-2">
                            <button onClick={handleSave} className="text-xs px-2 py-1 bg-indigo-500 text-white rounded-md hover:bg-indigo-600">Save</button>
                            <button onClick={handleCancel} className="text-xs px-2 py-1 bg-gray-300 dark:bg-gray-600 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500">Cancel</button>
                            </div>
                        </div>
                        ) : (
                        <div className="flex-1 group cursor-pointer" onClick={() => setIsEditing(true)}>
                            <div className="flex items-center">
                                <p className="font-semibold">{userProfile.name}</p>
                                <PencilIcon className="w-3 h-3 ml-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{userProfile.role}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{userProfile.email}</p>
                        </div>
                        )}
                    </div>
                </div>
                <nav className="flex-1">
                    <h3 className="px-2 mb-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">Modes</h3>
                    <ul>
                        <li className="mb-1">
                            <button onClick={() => onModeChange(ChatMode.COACH)} className={getLinkClass(ChatMode.COACH)}>
                                <span className="mr-3 text-lg">💬</span>
                                Career Coach
                            </button>
                        </li>
                         <li className="mb-1">
                            <button onClick={() => onModeChange(ChatMode.JOB_FINDER)} className={getLinkClass(ChatMode.JOB_FINDER)}>
                                <BriefcaseIcon className="w-5 h-5 mr-3" />
                                Job Finder
                            </button>
                        </li>
                        <li className="mb-1">
                            <button onClick={() => onModeChange(ChatMode.RESUME_ANALYZER)} className={getLinkClass(ChatMode.RESUME_ANALYZER)}>
                                <DocumentTextIcon className="w-5 h-5 mr-3" />
                                Resume Analyzer
                            </button>
                        </li>
                        <li className="mb-1">
                            <button onClick={() => onModeChange(ChatMode.INTERVIEW_PRACTICE)} className={getLinkClass(ChatMode.INTERVIEW_PRACTICE)}>
                                <MicrophoneIcon className="w-5 h-5 mr-3" />
                                Interview Practice
                            </button>
                        </li>
                        <li className="mb-1">
                            <button onClick={() => onModeChange(ChatMode.VIDEO_SUMMARY)} className={getLinkClass(ChatMode.VIDEO_SUMMARY)}>
                                <FilmIcon className="w-5 h-5 mr-3" />
                                Video Summary
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <UserIcon className="w-6 h-6 text-gray-500" />
                    <div className="ml-3">
                        <p className="text-sm font-medium">Upgrade to Pro</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Unlock advanced features.</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};