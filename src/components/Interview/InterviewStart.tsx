import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { interviewApi } from '@/services/api.ts'
import { Candidate } from '@/types/interview.ts'

const InterviewStart: React.FC = () => {
    const navigate = useNavigate()
    const [formData, setFormData] = useState<Candidate>({
        name: '',
        email: '',
        position: 'backend',
        experienceLevel: 'middle',
    })
    const [language, setLanguage] = useState('python')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const response = await interviewApi.startInterview({
                candidate_name: formData.name,
                email: formData.email,
                position: formData.position,
                experience_level: formData.experienceLevel,
                language: language,
            })

            navigate(`/interview/${response.data.interview.id}`)
        } catch (error) {
            console.error('Error starting interview:', error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Начните собеседование
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Заполните информацию о себе чтобы начать
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                Имя
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                                Позиция
                            </label>
                            <select
                                id="position"
                                value={formData.position}
                                onChange={(e) => setFormData({ ...formData, position: e.target.value as any })}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="backend">Backend Developer</option>
                                <option value="frontend">Frontend Developer</option>
                                <option value="fullstack">Fullstack Developer</option>
                                <option value="data_scientist">Data Scientist</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="experience" className="block text-sm font-medium text-gray-700">
                                Уровень опыта
                            </label>
                            <select
                                id="experience"
                                value={formData.experienceLevel}
                                onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value as any })}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="junior">Junior</option>
                                <option value="middle">Middle</option>
                                <option value="senior">Senior</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="language" className="block text-sm font-medium text-gray-700">
                                Язык программирования
                            </label>
                            <select
                                id="language"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="python">Python</option>
                                <option value="javascript">JavaScript</option>
                                <option value="java">Java</option>
                                <option value="cpp">C++</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                        >
                            {isLoading ? 'Загрузка...' : 'Начать собеседование'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default InterviewStart