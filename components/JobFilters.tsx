
import React from 'react';
import { JobFilters as JobFiltersType, ExperienceLevel, JobType } from '../types';
import { FilterIcon } from './icons/FilterIcon';

interface JobFiltersProps {
    filters: JobFiltersType;
    onChange: (filters: JobFiltersType) => void;
}

export const JobFilters: React.FC<JobFiltersProps> = ({ filters, onChange }) => {
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        onChange({
            ...filters,
            [name]: value,
        });
    };

    const inputClass = "w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors";

    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center mb-2">
                    <FilterIcon className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                    <h3 className="text-sm font-semibold">Filter Job Search</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="location" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Location</label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value={filters.location}
                            onChange={handleInputChange}
                            placeholder="e.g., San Francisco, Remote"
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label htmlFor="experience" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Experience Level</label>
                        <select
                            id="experience"
                            name="experience"
                            value={filters.experience}
                            onChange={handleInputChange}
                            className={inputClass}
                        >
                            {Object.values(ExperienceLevel).map(level => (
                                <option key={level} value={level}>{level}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="jobType" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Job Type</label>
                        <select
                            id="jobType"
                            name="jobType"
                            value={filters.jobType}
                            onChange={handleInputChange}
                            className={inputClass}
                        >
                             {Object.values(JobType).map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};
