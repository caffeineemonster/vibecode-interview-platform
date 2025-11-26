import React from 'react'
import { useParams } from 'react-router-dom'
import { CheckCircle, XCircle, TrendingUp, Clock } from 'lucide-react'

const InterviewResults: React.FC = () => {
    const { id } = useParams<{ id: string }>()

    // Демо данные
    const results = {
        totalScore: 82,
        tasksCompleted: 3,
        timeSpent: 45,
        strengths: [
            'Отличное знание алгоритмов',
            'Хорошие навыки оптимизации',
            'Чистый и читаемый код'
        ],
        improvements: [
            'Уделить внимание обработке граничных случаев',
            'Практиковать более сложные структуры данных'
        ],
        tasks: [
            { name: 'Задача 1', score: 85, difficulty: 'medium' },
            { name: 'Задача 2', score: 72, difficulty: 'hard' },
            { name: 'Задача 3', score: 90, difficulty: 'hard' }
        ]
    }

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Результаты собеседования</h1>
                <p className="text-gray-600">ID: {id}</p>
            </div>

            {/* Общая статистика */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                    <div className="text-3xl font-bold text-primary-600 mb-2">{results.totalScore}</div>
                    <div className="text-gray-600">Общий балл</div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">{results.tasksCompleted}</div>
                    <div className="text-gray-600">Задач решено</div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{results.timeSpent}</div>
                    <div className="text-gray-600">Минут потрачено</div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                        {results.totalScore >= 80 ? 'A' : results.totalScore >= 60 ? 'B' : 'C'}
                    </div>
                    <div className="text-gray-600">Оценка</div>
                </div>
            </div>

            {/* Детали по задачам */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Результаты по задачам</h2>
                <div className="space-y-4">
                    {results.tasks.map((task, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h3 className="font-medium text-gray-900">{task.name}</h3>
                                <p className="text-sm text-gray-600 capitalize">{task.difficulty} уровень</p>
                            </div>
                            <div className="flex items-center space-x-4">
                <span className={`text-lg font-bold ${
                    task.score >= 80 ? 'text-green-600' :
                        task.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {task.score} баллов
                </span>
                                {task.score >= 60 ? (
                                    <CheckCircle className="h-6 w-6 text-green-500" />
                                ) : (
                                    <XCircle className="h-6 w-6 text-red-500" />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Сильные стороны и улучшения */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                        Сильные стороны
                    </h2>
                    <ul className="space-y-2">
                        {results.strengths.map((strength, index) => (
                            <li key={index} className="flex items-start space-x-2">
                                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{strength}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <Clock className="h-5 w-5 text-blue-600 mr-2" />
                        Рекомендации
                    </h2>
                    <ul className="space-y-2">
                        {results.improvements.map((improvement, index) => (
                            <li key={index} className="flex items-start space-x-2">
                                <div className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0">•</div>
                                <span className="text-gray-700">{improvement}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="text-center mt-8">
                <button
                    onClick={() => window.print()}
                    className="btn-primary"
                >
                    Экспорт в PDF
                </button>
            </div>
        </div>
    )
}

export default InterviewResults