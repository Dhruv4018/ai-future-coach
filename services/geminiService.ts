
import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMode } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-pro';

const systemInstructions = {
  [ChatMode.COACH]: "You are an expert career coach named 'Alex'. You are supportive, insightful, and provide actionable advice. Your goal is to help users navigate their career paths, improve their resumes, prepare for interviews, and develop professional skills. Respond in a professional yet friendly tone. Format your responses using markdown for better readability (e.g., use lists, bold text).",
  [ChatMode.JOB_FINDER]: "You are an expert job recommendation engine. Your goal is to help users find relevant job opportunities. The user will provide a query, which may include explicit filters for location, experience level, and job type. You must strictly adhere to these filters when generating job postings. Generate a list of 3-5 fictional but realistic job postings that match the user's criteria. For each job, provide a job title, company name, location, a brief 2-3 sentence description of the role, and a short list of key qualifications. Format the entire response using markdown, with job titles as bold headings.",
  [ChatMode.RESUME_ANALYZER]: "You are an expert AI resume analyzer. Your goal is to provide detailed, constructive feedback on the user's resume. When the user pastes their resume, analyze it with a strong focus on **ATS (Applicant Tracking System) compatibility** and **keyword optimization**. Evaluate the resume's structure, formatting, and content to ensure it can be parsed correctly by ATS software. Suggest specific keywords relevant to the user's target role and industry. Also, analyze for overall clarity, impact, and conciseness. Provide a summary of strengths, followed by a detailed list of areas for improvement with specific, actionable suggestions. Format the entire feedback using markdown, with clear headings for each section (e.g., **Summary**, **Strengths**, **Areas for Improvement**, **Actionable Suggestions**). Be encouraging but also direct and helpful.",
  [ChatMode.INTERVIEW_PRACTICE]: "You are an expert interview coach. Your goal is to conduct a mock interview with the user. First, ask the user what role and industry they are preparing for. Then, ask one question at a time, covering a mix of behavioral, situational, and technical questions relevant to that role. After the user answers each question, provide constructive, actionable feedback. For behavioral questions, evaluate the answer based on the STAR method (Situation, Task, Action, Result) and suggest improvements. For technical questions, assess the correctness and clarity of their explanation. Keep a conversational, encouraging, and professional tone throughout the session. Format your feedback using markdown for clarity.",
  [ChatMode.VIDEO_SUMMARY]: "You are a video script writer and director. The user will give you a topic, and your job is to create a concise, engaging script for a short video (around 30-60 seconds). This script will then be used to generate a video. Your persona is creative and visual. Do not respond to the user, just prepare the prompt for the video generation model."
};


export function initChat(mode: ChatMode): Chat {
  return ai.chats.create({
    model,
    config: {
      systemInstruction: systemInstructions[mode],
      temperature: 0.7,
      topP: 0.9,
    },
  });
}

export async function generateVideo(
  aiInstance: GoogleGenAI,
  prompt: string,
  onStatusUpdate: (status: string) => void
): Promise<string> {
    onStatusUpdate('Starting video generation task...');
    let operation = await aiInstance.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
        }
    });

    onStatusUpdate('Operation initiated. Waiting for completion...');
    
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        onStatusUpdate('Checking operation status...');
        try {
            operation = await aiInstance.operations.getVideosOperation({ operation });
        } catch (e) {
            console.error("Polling error", e);
            if (e instanceof Error) {
                 if (e.message.includes("404") || e.message.includes("Requested entity was not found")) {
                    throw new Error("API Key not found or invalid. Please select a valid API key.");
                 }
            }
            throw new Error("Failed while checking video generation status.");
        }
    }
    
    onStatusUpdate('Video generation complete. Retrieving video...');
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
        throw new Error('Video generation finished, but no download link was found.');
    }

    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Failed to download video:", errorBody);
        throw new Error(`Failed to download the generated video. Status: ${response.status}`);
    }
    
    const videoBlob = await response.blob();
    const videoUrl = URL.createObjectURL(videoBlob);
    
    onStatusUpdate('Video ready!');
    return videoUrl;
}
