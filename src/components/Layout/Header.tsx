import React from 'react'
import { Link } from 'react-router-dom'
import { Code2, Brain } from 'lucide-react'

const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-sm border-b">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <Link to="/" className="flex items-center space-x-2 text-primary-600 hover:text-primary-700">
                        <Brain className="h-8 w-8" />
                        <span className="text-xl font-bold">VibeCode</span>
                    </Link>

                    <nav className="flex items-center space-x-6">
                        <Link
                            to="/"
                            className="text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            Главная
                        </Link>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <Code2 className="h-4 w-4" />
                            <span>AI Interview Platform</span>
                        </div>
                    </nav>
                </div>
            </div>
        </header>
    )
}

export default Header