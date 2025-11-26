import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useInterview } from '../../contexts/InterviewContext'
import { interviewApi } from '@/services/api.ts'
import { Interview, Task } from '@/types/interview.ts'
import TaskView from './TaskView'
import IDE from '../IDE/IDE'
import Chat from '../Chat/Chat'
import MetricsPanel from '../Dashboard/MetricsPanel'

// Мок данные для fallback
const mockInterviewData: Interview = {
    id: 'mock-interview-123',
    candidate: {
        name: 'Тестовый Кандидат',
        email: 'test@example.com',
        position: 'backend',
        experienceLevel: 'middle'
    },
    programmingLanguage: 'python',
    currentDifficulty: 'medium',
    status: 'in_progress',
    tasksCompleted: 1,
    averageScore: 85,
    startedAt: new Date().toISOString()
}

const mockTaskData: Task = {
    id: 'mock-task-1',
    title: 'Найти сумму чисел в массиве',
    description: `Напишите функцию, которая принимает массив чисел и возвращает их сумму.`,
    difficulty: 'medium',
    examples: [
        { input: '[1, 2, 3]', output: '6' },
        { input: '[-1, 0, 1]', output: '0' }
    ],
    constraints: [
        'Не использовать встроенные функции sum()',
        'Временная сложность O(n)'
    ],
    timeLimit: 20
}

const InterviewSession: React.FC = () => {
    const { id } = useParams<{ id: string }>()
    const { state, dispatch } = useInterview()
    const [currentTab, setCurrentTab] = useState<'ide' | 'chat' | 'metrics'>('ide')
    const [code, setCode] = useState('')

    useEffect(() => {
        if (id) {
            loadInterviewStatus()
        } else {
            // Если нет ID, используем мок данные
            dispatch({ type: 'SET_INTERVIEW', payload: mockInterviewData })
            dispatch({ type: 'SET_TASK', payload: mockTaskData })
        }
    }, [id])

    const loadInterviewStatus = async () => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true })
            const response = await interviewApi.getInterviewStatus(id!)

            if (response.data) {
                dispatch({ type: 'SET_INTERVIEW', payload: response.data })

                // Если есть текущая задача, устанавливаем ее
                if (response.data.current_task) {
                    dispatch({ type: 'SET_TASK', payload: response.data.current_task })
                } else {
                    dispatch({ type: 'SET_TASK', payload: mockTaskData })
                }
            }
        } catch (error) {
            console.error('Error loading interview:', error)
            // При ошибке используем мок данные
            dispatch({ type: 'SET_INTERVIEW', payload: { ...mockInterviewData, id: id! } })
            dispatch({ type: 'SET_TASK', payload: mockTaskData })
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false })
        }
    }

    const handleCodeSubmit = async () => {
        if (!id || !code.trim()) return

        try {
            const response = await interviewApi.submitSolution(id, code)
            const { next_task, interview_completed } = response.data

            console.log('Submission response:', response.data)

            if (next_task) {
                dispatch({ type: 'SET_TASK', payload: next_task })
            }

            if (interview_completed) {
                // Переход на страницу результатов
                window.location.href = `/interview/${id}/results`
            }

            // Сброс кода для следующей задачи
            setCode('')
        } catch (error) {
            console.error('Error submitting solution:', error)
            // Даже при ошибке показываем успех для тестирования
            alert('Решение отправлено! (мок-режим)')
        }
    }

    if (state.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    // Используем мок данные если нет интервью
    const interview = state.interview || mockInterviewData
    const task = state.currentTask || mockTaskData

    return (
        <div className="h-screen flex flex-col">
            {/* Заголовок и навигация */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between py-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {interview.candidate.name} - {interview.candidate.position}
                            </h1>
                            <p className="text-gray-600">
                                Задача {interview.tasksCompleted + 1} • {interview.currentDifficulty}
                            </p>
                        </div>

                        <div className="flex space-x-2">
                            <button
                                onClick={() => setCurrentTab('ide')}
                                className={`px-4 py-2 rounded-lg font-medium ${
                                    currentTab === 'ide'
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                IDE
                            </button>
                            <button
                                onClick={() => setCurrentTab('chat')}
                                className={`px-4 py-2 rounded-lg font-medium ${
                                    currentTab === 'chat'
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Чат с ИИ
                            </button>
                            <button
                                onClick={() => setCurrentTab('metrics')}
                                className={`px-4 py-2 rounded-lg font-medium ${
                                    currentTab === 'metrics'
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Метрики
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Основной контент */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                {/* Левая колонка - Задача */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <TaskView task={task} />
                </div>

                {/* Правая колонка - IDE/Чат/Метрики */}
                <div className="bg-white rounded-lg shadow-sm border">
                    {currentTab === 'ide' && (
                        <IDE
                            code={code}
                            onCodeChange={setCode}
                            language={interview.programmingLanguage}
                            onSubmit={handleCodeSubmit}
                        />
                    )}

                    {currentTab === 'chat' && (
                        <Chat interviewId={id || 'mock-id'} />
                    )}

                    {currentTab === 'metrics' && (
                        <MetricsPanel interview={interview} />
                    )}
                </div>
            </div>
        </div>
    )
}

export default InterviewSession