import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaClock, FaAngleLeft, FaAngleRight, FaTrophy, FaTimesCircle, FaCheckCircle } from 'react-icons/fa';
import api from '../../config/axios';
import PracticeSession from './PracticeSession';
import '../../styles/Dashboard.css';
import '../../styles/Student.css';

const ExamRunner = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const response = await api.get(`/exams/${examId}`);
                if (response.data) {
                    const examData = response.data;
                    // Ensure questions is parsed if it's a string (though PG driver usually parses JSONB automatically)
                    if (typeof examData.questions === 'string') {
                        examData.questions = JSON.parse(examData.questions);
                    }

                    setExam(examData);
                    if (examData.duration > 0) {
                        const durationSecs = examData.duration * 60;
                        setTimeLeft(durationSecs);
                    }
                }
            } catch (error) {
                console.error("Failed to load exam:", error);
                alert("Failed to load exam. It may not exist.");
                navigate('/student/exams');
            } finally {
                setLoading(false);
            }
        };

        if (examId) fetchExam();
    }, [examId, navigate]);

    useEffect(() => {
        if (!exam || isSubmitted || timeLeft <= 0 || exam.duration === 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit(); // Auto-submit
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isSubmitted, exam]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleAnswer = (val) => {
        setAnswers(prev => ({ ...prev, [currentQIndex]: val }));
    };

    const handleSubmit = async () => {
        if (isSubmitted) return;

        try {
            let gainedPoints = 0;
            let totalPoints = 0;

            const questions = exam.questions || [];
            questions.forEach((q, index) => {
                totalPoints += (q.marks || 0);
                if (q.type === 'mcq' && answers[index] === q.correctAnswer) {
                    gainedPoints += (q.marks || 0);
                } else if (q.type === 'coding') {
                    // Logic for coding validation (e.g., test cases). For MVP, we assume check > 20 chars
                    const userCode = answers[index];
                    if (userCode && userCode.length > 20) {
                        gainedPoints += (q.marks || 0);
                    }
                }
            });

            const percentage = totalPoints === 0 ? 100 : Math.round((gainedPoints / totalPoints) * 100);
            const passScore = exam.pass_score || exam.passScore || 0;
            const passed = percentage >= passScore;

            // Submit to Backend
            await api.post('/exam-result', {
                examId: exam.exam_id || examId, // Prefer DB ID
                score: percentage,
                passed,
                courseName: exam.title // Use exam title as course name for cert if real course name not available, or fetch it
            });

            setResult({ percentage, passed });
            setIsSubmitted(true);

        } catch (error) {
            console.error("Error submitting exam:", error);
            alert("An error occurred while submitting. Please try again.");
        }
    };

    if (loading) return <div className="p-8">Loading Assessment...</div>;
    if (!exam) return <div className="p-8">Exam not found.</div>;

    if (isSubmitted && result) {
        return (
            <div className="exam-runner-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <div className="result-container" style={{ width: '100%', maxWidth: '600px' }}>
                    {result.passed ? (
                        <div className="result-pass">
                            <FaTrophy size={80} className="mb-md" style={{ color: '#E8AA25', display: 'block', margin: '0 auto 20px' }} />
                            <h2 className="mb-sm text-3xl font-bold">Excellent Work!</h2>
                            <p className="text-xl mb-md">You passed <strong>{exam.title}</strong></p>
                            <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#16A34A', marginBottom: '20px' }}>
                                {result.percentage}%
                            </div>
                            <p className="mb-lg">Your result has been recorded.</p>
                            <div className="flex-center-gap" style={{ justifyContent: 'center' }}>
                                <button className="btn-secondary" onClick={() => navigate('/student/dashboard')}>Back to Home</button>
                                <button className="btn-primary" onClick={() => navigate('/student/certificates')}>View Certificate</button>
                            </div>
                        </div>
                    ) : (
                        <div className="result-fail">
                            <FaTimesCircle size={80} className="mb-md" style={{ display: 'block', margin: '0 auto 20px' }} />
                            <h2 className="mb-sm text-3xl font-bold">Assessment Failed</h2>
                            <p className="text-xl mb-md">You scored</p>
                            <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '10px' }}>
                                {result.percentage}%
                            </div>
                            <p className="mb-lg" style={{ color: '#6b7280' }}>Required to pass: {exam.pass_score || exam.passScore}%</p>
                            <div className="flex-center-gap" style={{ justifyContent: 'center' }}>
                                <button className="btn-secondary" onClick={() => navigate('/student/dashboard')}>Back to Home</button>
                                <button className="btn-primary" style={{ background: '#DC2626', border: 'none', color: '#ffffff' }} onClick={() => window.location.reload()}>Retake Exam</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    const questions = exam.questions || [];
    const currentQ = questions[currentQIndex];
    if (!currentQ) return <div>Invalid Question Data</div>;

    return (
        <div className="exam-runner-container">
            <div className="exam-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button onClick={() => { if (window.confirm("Quit exam? Progress will be lost.")) navigate(-1); }} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: 0.7 }}>
                        <FaAngleLeft size={20} /> <span style={{ fontSize: '0.9rem', marginLeft: '5px' }}>Exit</span>
                    </button>
                    <h3 className="exam-header-title" style={{ margin: 0, color: 'white', fontSize: '1.1rem' }}>{exam.title}</h3>
                </div>
                <div className="flex-center-gap">
                    <span className={`exam-timer-text ${timeLeft < 300 ? 'urgent' : ''}`} style={{ background: timeLeft < 300 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.1)', color: timeLeft < 300 ? '#fca5a5' : 'white', padding: '6px 15px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem', fontWeight: 'bold', border: timeLeft < 300 ? '1px solid #ef4444' : '1px solid transparent' }}>
                        <FaClock /> {formatTime(timeLeft)}
                    </span>
                    <button className="btn-primary exam-btn-finish" onClick={handleSubmit} style={{ background: '#ef4444', border: 'none', marginLeft: '15px' }}>Finish Test</button>
                </div>
            </div>

            <div className="exam-layout">
                <div className="exam-sidebar">
                    <div style={{ marginBottom: '20px', fontSize: '0.9rem', color: '#64748b' }}>
                        Question {currentQIndex + 1} of {questions.length}
                    </div>
                    <div className="exam-question-grid">
                        {questions.map((q, idx) => {
                            let statusClass = '';
                            if (idx === currentQIndex) statusClass = 'active';
                            else if (answers[idx]) statusClass = 'answered';
                            return (
                                <button key={idx} onClick={() => setCurrentQIndex(idx)} className={`exam-q-btn ${statusClass}`} title={`Question ${idx + 1}`}>
                                    {idx + 1}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className={`exam-content ${currentQ.type === 'coding' ? 'no-padding' : ''}`}>
                    {currentQ.type === 'coding' ? (
                        <div className="flex flex-col h-full">
                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <PracticeSession question={currentQ} value={answers[currentQIndex]} onChange={(val) => handleAnswer(val)} />
                            </div>
                            <div className="flex-between-center p-3 bg-[#2d2d2d] border-t border-[#333] text-white">
                                <button className="btn-ce secondary" disabled={currentQIndex === 0} onClick={() => setCurrentQIndex(prev => prev - 1)}><FaAngleLeft /> Previous</button>
                                {currentQIndex < questions.length - 1 ? (
                                    <button className="btn-ce run" onClick={() => setCurrentQIndex(prev => prev + 1)}>Next <FaAngleRight /></button>
                                ) : (
                                    <button className="btn-ce submit" onClick={handleSubmit}>Submit Test</button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="exam-card">
                            <div className="exam-card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="text-lg font-bold" style={{ color: '#334155' }}>Question {currentQIndex + 1}</span>
                                <span className="status-badge neutral">{currentQ.marks} Marks</span>
                            </div>
                            <div className="exam-card-text" style={{ flex: 1 }}>
                                <p className="exam-question-text" style={{ fontSize: '1.2rem', lineHeight: '1.6', color: '#1e293b', fontWeight: 500 }}>{currentQ.text}</p>
                            </div>
                            <div className="exam-options-container" style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
                                {currentQ.options.map((opt, i) => (
                                    <label key={i} className={`question-option ${answers[currentQIndex] === opt ? 'selected' : ''}`} style={{ padding: '15px 20px', border: answers[currentQIndex] === opt ? '2px solid #3b82f6' : '1px solid #e2e8f0', borderRadius: '8px', background: answers[currentQIndex] === opt ? '#eff6ff' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <input type="radio" name={`q-${currentQ.id}`} value={opt} checked={answers[currentQIndex] === opt} onChange={() => handleAnswer(opt)} className="option-radio" style={{ width: '18px', height: '18px' }} />
                                        <span style={{ fontSize: '1rem', color: answers[currentQIndex] === opt ? '#1e40af' : '#475569' }}>{opt}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="exam-footer" style={{ marginTop: 'auto', paddingTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
                                <button className="btn-secondary" disabled={currentQIndex === 0} onClick={() => setCurrentQIndex(prev => prev - 1)} style={{ visibility: currentQIndex === 0 ? 'hidden' : 'visible' }}><FaAngleLeft /> Previous</button>
                                {currentQIndex < questions.length - 1 ? (
                                    <button className="btn-primary" onClick={() => setCurrentQIndex(prev => prev + 1)}>Next <FaAngleRight /></button>
                                ) : (
                                    <button className="btn-primary exam-btn-submit" onClick={handleSubmit}>Submit Test</button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExamRunner;