
export enum Role {
    USER = 'user',
    MODEL = 'model',
}

export enum ChatMode {
    COACH = 'coach',
    JOB_FINDER = 'job_finder',
    RESUME_ANALYZER = 'resume_analyzer',
    INTERVIEW_PRACTICE = 'interview_practice',
    VIDEO_SUMMARY = 'video_summary',
}

export interface TextPart {
    text: string;
    videoUrl?: never;
}

export interface VideoPart {
    text?: never;
    videoUrl: string;
}

export type MessagePart = TextPart | VideoPart;


export interface Message {
    role: Role;
    parts: MessagePart[];
}

export enum ExperienceLevel {
    ANY = 'Any',
    ENTRY = 'Entry-level',
    MID = 'Mid-level',
    SENIOR = 'Senior',
}

export enum JobType {
    ANY = 'Any',
    FULL_TIME = 'Full-time',
    PART_TIME = 'Part-time',
    CONTRACT = 'Contract',
    INTERNSHIP = 'Internship',
}

export interface JobFilters {
    location: string;
    experience: ExperienceLevel;
    jobType: JobType;
}
