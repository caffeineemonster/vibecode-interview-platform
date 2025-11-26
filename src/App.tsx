import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { InterviewProvider } from './contexts/InterviewContext'
import Layout from './components/Layout/Layout'
import InterviewStart from './components/Interview/InterviewStart'
import InterviewSession from './components/Interview/InterviewSession'
import InterviewResults from './components/Interview/InterviewResults'
import './styles/global.css'

function App() {
    return (
        <InterviewProvider>
            <Router>
                <Layout>
                    <Routes>
                        <Route path="/" element={<InterviewStart />} />
                        <Route path="/interview/:id" element={<InterviewSession />} />
                        <Route path="/interview/:id/results" element={<InterviewResults />} />
                        <Route path="*" element={<div>404 - Страница не найдена</div>} />
                    </Routes>
                </Layout>
            </Router>
        </InterviewProvider>
    )
}

export default App