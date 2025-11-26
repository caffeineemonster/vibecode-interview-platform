import React from 'react'
import { Task, TestCase } from '@/types/interview.ts'
import { Clock, AlertCircle, CheckCircle } from 'lucide-react'

interface TaskViewProps {
    task: Task | null
}

const TaskView: React.FC<TaskViewProps> = ({ task }) => {
    if (!task) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-500">Загрузка задачи...</p>
            </div>
        )
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'easy': return 'text-green-600 bg-green-100'
            case 'medium': return 'text-yellow-600 bg-yellow-100'
            case 'hard': return 'text-red-600 bg-red-100'
            default: return 'text-gray-600 bg-gray-100'
        }
    }

    return (
        <div className="space-y-6">
            {/* Заголовок и сложность */}
            <div className="flex items-start justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{task.title}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(task.difficulty)}`}>
          {task.difficulty === 'easy' && 'Легко'}
                    {task.difficulty === 'medium' && 'Средне'}
                    {task.difficulty === 'hard' && 'Сложно'}
        </span>
            </div>

            {/* Таймер */}
            <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="h-5 w-5" />
                <span>Лимит времени: {task.timeLimit} минут</span>
            </div>

            {/* Описание задачи */}
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Описание</h3>
                <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 whitespace-pre-line">{task.description}</p>
                </div>
            </div>

            {/* Примеры */}
            {task.examples && task.examples.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Примеры</h3>
                    <div className="space-y-3">
                        {task.examples.map((example: TestCase, index: number) => (
                            <div key={index} className="bg-gray-50 rounded-lg p-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700">Вход:</span>
                                        <pre className="mt-1 text-gray-900">{example.input}</pre>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Выход:</span>
                                        <pre className="mt-1 text-gray-900">{example.output}</pre>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Ограничения */}
            {task.constraints && task.constraints.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Ограничения</h3>
                    <ul className="space-y-2">
                        {task.constraints.map((constraint: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                                <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{constraint}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Подсказки */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                        <h4 className="font-medium text-blue-900">Совет</h4>
                        <p className="text-blue-800 text-sm mt-1">
                            Обсудите ваш подход с ИИ-интервьюером если нужна помощь или хотите получить обратную связь
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TaskView