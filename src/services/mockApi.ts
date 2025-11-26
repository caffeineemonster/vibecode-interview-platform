import { Interview, Task } from '../types/interview'

// Мок данные для тестирования
export const mockInterview: Interview = {
    id: 'mock-interview-123',
    candidate: {
        name: 'Иван Тестов',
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

export const mockTask: Task = {
    id: 'mock-task-1',
    title: 'Найти сумму чисел в массиве',
    description: `Напишите функцию, которая принимает массив чисел и возвращает их сумму.

Пример:
- Вход: [1, 2, 3, 4, 5]
- Выход: 15

Требования:
- Функция должна работать с массивами любой длины
- Обрабатывать пустые массивы (возвращать 0)
- Работать с отрицательными числами`,
    difficulty: 'medium',
    examples: [
        { input: '[1, 2, 3]', output: '6' },
        { input: '[-1, 0, 1]', output: '0' },
        { input: '[]', output: '0' }
    ],
    constraints: [
        'Не использовать встроенные функции sum()',
        'Временная сложность O(n)',
        'Пространственная сложность O(1)'
    ],
    timeLimit: 20
}

// Функции мок API
export const mockApi = {
    startInterview: (candidateData: any) => {
        console.log('Mock API: startInterview called with', candidateData)
        return Promise.resolve({
            data: {
                interview: {
                    ...mockInterview,
                    candidate: {
                        name: candidateData.candidate_name,
                        email: candidateData.email,
                        position: candidateData.position,
                        experienceLevel: candidateData.experience_level
                    },
                    programmingLanguage: candidateData.language
                },
                first_task: mockTask
            }
        })
    },

    submitSolution: (interviewId: string, code: string) => {
        console.log('Mock API: submitSolution called', { interviewId, code })
        return Promise.resolve({
            data: {
                score: Math.floor(Math.random() * 30) + 70, // 70-100
                feedback: 'Отличное решение! Код чистый и эффективный. Вы правильно обработали граничные случаи.',
                next_task: Math.random() > 0.5 ? {
                    ...mockTask,
                    id: 'mock-task-2',
                    title: 'Проверка палиндрома',
                    description: 'Напишите функцию, которая проверяет, является ли строка палиндромом.',
                    difficulty: 'hard'
                } : null,
                interview_completed: Math.random() > 0.7
            }
        })
    },

    getInterviewStatus: (interviewId: string) => {
        console.log('Mock API: getInterviewStatus called for', interviewId)
        return Promise.resolve({
            data: {
                ...mockInterview,
                id: interviewId,
                current_task: mockTask
            }
        })
    }
}