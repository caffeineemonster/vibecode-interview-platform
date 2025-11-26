import React from 'react'
import Editor from '@monaco-editor/react'
import { Send } from 'lucide-react'

interface IDEProps {
    code: string
    onCodeChange: (code: string) => void
    language: string
    onSubmit: () => void
}

const IDE: React.FC<IDEProps> = ({ code, onCodeChange, language, onSubmit }) => {
    const handleEditorChange = (value: string | undefined) => {
        onCodeChange(value || '')
    }

    const getLanguageForEditor = (lang: string) => {
        const mapping: { [key: string]: string } = {
            python: 'python',
            javascript: 'javascript',
            java: 'java',
            cpp: 'cpp',
        }
        return mapping[lang] || 'python'
    }

    return (
        <div className="flex flex-col h-96 lg:h-full">
            {/* Панель инструментов IDE */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">
            {language.toUpperCase()}
          </span>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        onClick={onSubmit}
                    >
                        <Send className="h-4 w-4" />
                        <span>Отправить решение</span>
                    </button>
                </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1">
                <Editor
                    height="300px"
                    language={getLanguageForEditor(language)}
                    value={code}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        lineNumbers: 'on',
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 2,
                        insertSpaces: true,
                        wordWrap: 'on',
                    }}
                />
            </div>

            {/* Простой терминал (заглушка) */}
            <div className="border-t">
                <div className="p-3 bg-black text-green-400 font-mono text-sm">
                    <div># Запустите код чтобы увидеть результат</div>
                    <div># Используйте кнопку "Отправить решение" для проверки</div>
                </div>
            </div>
        </div>
    )
}

export default IDE