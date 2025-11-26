import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { Interview, Task } from '../types/interview'

interface InterviewState {
    interview: Interview | null
    currentTask: Task | null
    isLoading: boolean
    error: string | null
}

type InterviewAction =
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_INTERVIEW'; payload: Interview }
    | { type: 'SET_TASK'; payload: Task }
    | { type: 'SET_ERROR'; payload: string }

const initialState: InterviewState = {
    interview: null,
    currentTask: null,
    isLoading: false,
    error: null,
}

const interviewReducer = (state: InterviewState, action: InterviewAction): InterviewState => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload }
        case 'SET_INTERVIEW':
            return { ...state, interview: action.payload, error: null }
        case 'SET_TASK':
            return { ...state, currentTask: action.payload }
        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false }
        default:
            return state
    }
}

const InterviewContext = createContext<{
    state: InterviewState
    dispatch: React.Dispatch<InterviewAction>
} | null>(null)

export const InterviewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(interviewReducer, initialState)

    return (
        <InterviewContext.Provider value={{ state, dispatch }}>
            {children}
        </InterviewContext.Provider>
    )
}

export const useInterview = () => {
    const context = useContext(InterviewContext)
    if (!context) {
        throw new Error('useInterview must be used within InterviewProvider')
    }
    return context
}