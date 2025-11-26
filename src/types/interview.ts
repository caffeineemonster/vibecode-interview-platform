export interface Candidate {
    name: string
    email: string
    position: 'backend' | 'frontend' | 'fullstack' | 'data_scientist'
    experienceLevel: 'junior' | 'middle' | 'senior'
}

export interface Interview {
    id: string
    candidate: Candidate
    programmingLanguage: string
    currentDifficulty: 'easy' | 'medium' | 'hard'
    status: 'started' | 'in_progress' | 'completed'
    tasksCompleted: number
    averageScore: number
    startedAt: string
    tasks?: Task[]
}

export interface Task {
    id: string
    title: string
    description: string
    difficulty: 'easy' | 'medium' | 'hard'
    examples: TestCase[]
    constraints: string[]
    timeLimit: number
}

export interface TestCase {
    input: string
    output: string
}

export interface CodeSubmission {
    code: string
    language: string
}

export interface CodeAnalysis {
    score: number
    feedback: string
    strengths: string[]
    improvements: string[]
    correctness_notes: string
    efficiency_notes: string
}