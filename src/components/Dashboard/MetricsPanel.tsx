import React from 'react'
import { Interview } from '@/types/interview.ts'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Clock, CheckCircle, Target } from 'lucide-react'

interface MetricsPanelProps {
    interview: Interview
}

interface ProgressData {
    task: string
    score: number
    time: number
}

interface DifficultyItem {
    level: string
    count: number
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ interview }) => {
    // Демо данные для графика
    const progressData: ProgressData[] = [
        { task: 'Задача 1', score: 85, time: 12 },
        { task: 'Задача 2', score: 72, time: 18 },
        { task: 'Задача 3', score: 90, time: 15 },
    ]

    const getDifficultyProgression = (): DifficultyItem[] => {
        const levels = ['easy', 'medium', 'hard']
        return levels.map(level => ({
            level,
            count: progressData.filter(task =>
                task.score > 80 ? level === 'hard' :
                    task.score > 60 ? level === 'medium' : 'easy'
            ).length
        }))
    }

    return (
        <div className="p-6 space-y-6">
            <h3 className="text-xl font-bold text-gray-900">Метрики собеседования</h3>

            {/* Статистика */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">Завершено</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{interview.tasksCompleted}</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        <span className="text-sm font-medium text-green-900">Средний балл</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600 mt-1">{interview.averageScore || 0}</p>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-yellow-600" />
                        <span className="text-sm font-medium text-yellow-900">Уровень</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-600 mt-1 capitalize">
                        {interview.currentDifficulty}
                    </p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                        <Target className="h-5 w-5 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Прогресс</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-600 mt-1">
                        {Math.round((interview.tasksCompleted / 3) * 100)}%
                    </p>
                </div>
            </div>

            {/* График прогресса */}
            <div className="bg-white border rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Прогресс по задачам</h4>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="task" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="score" fill="#2563eb" name="Баллы" />
                        <Bar dataKey="time" fill="#f59e0b" name="Время (мин)" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Прогресс сложности */}
            <div className="bg-white border rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Прогресс сложности</h4>
                <div className="space-y-2">
                    {getDifficultyProgression().map((item: DifficultyItem) => (
                        <div key={item.level} className="flex items-center justify-between">
                            <span className="capitalize text-gray-700">{item.level}</span>
                            <div className="flex items-center space-x-2">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${
                                            item.level === 'easy' ? 'bg-green-500' :
                                                item.level === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                                        }`}
                                        style={{ width: `${(item.count / 3) * 100}%` }}
                                    ></div>
                                </div>
                                <span className="text-sm text-gray-600">{item.count}/3</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default MetricsPanel