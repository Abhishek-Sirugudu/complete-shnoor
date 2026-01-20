import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaSave, FaArrowRight, FaArrowLeft, FaTrash, FaListUl, FaCode } from 'react-icons/fa';
import Editor from '@monaco-editor/react';
import api from '../../config/axios';
import '../../styles/Dashboard.css';
import '../../styles/CodeEditor.css';

const ExamBuilder = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Exam',
    duration: 60,
    passScore: 70,
    questions: []
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addQuestion = (type) => {
    const newQ = type === 'mcq'
      ? { id: Date.now(), type: 'mcq', text: '', options: ['', '', '', ''], correctAnswer: '', marks: 5 }
      : { id: Date.now(), type: 'coding', title: '', text: '', constraints: '', starterCode: '// Write your code here', testCases: [], marks: 20, language: 'javascript' };

    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQ]
    }));
  };

  const updateQuestion = (qId, field, value) => {
    setFormData(prev => {
      const updatedQuestions = prev.questions.map(q => {
        if (q.id === qId) {
          return { ...q, [field]: value };
        }
        return q;
      });
      return { ...prev, questions: updatedQuestions };
    });
  };

  const removeQuestion = (qId) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== qId)
    }));
  };

  const validateForm = () => {
    if (!formData.title) return "Exam title is required.";
    if (formData.questions.length === 0) return "Please add at least one question.";

    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i];
      if (!q.text && !q.title) return `Question ${i + 1} is missing text/title.`;
      if (q.type === 'mcq') {
        if (q.options.some(o => !o)) return `Question ${i + 1} has empty options.`;
        if (!q.correctAnswer) return `Question ${i + 1} needs a correct answer selected.`;
      }
    }
    return null;
  };

  const handleSave = async () => {
    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    setLoading(true);

    try {
      // POST to backend
      const payload = {
        title: formData.title,
        description: formData.description,
        duration: parseInt(formData.duration),
        passScore: parseInt(formData.passScore),
        questions: formData.questions
      };

      await api.post(`/courses/${courseId}/exams`, payload);
      alert("Exam created successfully!");
      navigate('/instructor/dashboard');
    } catch (err) {
      console.error("Failed to save exam:", err);
      alert("Failed to save exam. " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Saving exam...</div>;

  return (
    <div className="content-area">
      <div className="page-title flex-between-center mb-lg">
        <h2>Create Exam</h2>
        <button className="btn-secondary" onClick={() => navigate('/instructor/dashboard')}>Cancel</button>
      </div>

      <div className="form-box full-width">
        <div className="tab-header">
          <div onClick={() => setStep(1)} className={`tab-item ${step === 1 ? 'active' : ''}`}>
            1. Configuration
          </div>
          <div onClick={() => setStep(2)} className={`tab-item ${step === 2 ? 'active' : ''}`}>
            2. Questions ({formData.questions.length})
          </div>
        </div>

        {step === 1 && (
          <div className="grid-2">
            <div className="form-group full-width">
              <label>Exam Title</label>
              <input name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Final Semester Exam" />
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} />
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input type="number" name="duration" value={formData.duration} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Pass Score (%)</label>
              <input type="number" name="passScore" value={formData.passScore} onChange={handleInputChange} />
            </div>
            <div className="form-group full-width flex-end mt-sm">
              <button className="btn-primary" onClick={() => setStep(2)}>Next: Add Questions <FaArrowRight /></button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex-center-gap mb-lg" style={{ justifyContent: 'center' }}>
              <button className="btn-secondary" onClick={() => addQuestion('mcq')}><FaListUl /> Add MCQ</button>
              <button className="btn-secondary" onClick={() => addQuestion('coding')}><FaCode /> Add Coding Question</button>
            </div>

            <div className="flex-column-gap">
              {formData.questions.map((q, index) => (
                <div key={q.id} className="question-block">
                  <div className="flex-between-center mb-sm">
                    <span style={{ fontWeight: 'bold' }}>Q{index + 1}. {q.type === 'coding' ? 'Coding Challenge' : 'Multiple Choice'}</span>
                    <div className="flex-center-gap">
                      <input
                        type="number"
                        placeholder="Marks"
                        className="input-sm"
                        value={q.marks}
                        onChange={(e) => updateQuestion(q.id, 'marks', parseInt(e.target.value) || 0)}
                      />
                      <button className="btn-icon delete" onClick={() => removeQuestion(q.id)}><FaTrash /></button>
                    </div>
                  </div>

                  {q.type === 'mcq' ? (
                    <div>
                      <input
                        className="question-text-input"
                        placeholder="Question Text"
                        value={q.text}
                        onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                      />
                      <div className="grid-2">
                        {q.options.map((opt, i) => (
                          <input
                            key={i}
                            placeholder={`Option ${String.fromCharCode(65 + i)}`}
                            value={opt}
                            onChange={(e) => {
                              const newOpts = [...q.options];
                              newOpts[i] = e.target.value;
                              updateQuestion(q.id, 'options', newOpts);
                            }}
                            className="option-input"
                          />
                        ))}
                      </div>
                      <div className="mt-sm">
                        <label style={{ fontSize: '0.9rem', marginRight: '10px' }}>Correct Answer:</label>
                        <select
                          value={q.correctAnswer}
                          onChange={(e) => updateQuestion(q.id, 'correctAnswer', e.target.value)}
                          className="select-sm"
                        >
                          <option value="">Select Option</option>
                          {q.options.map((opt, i) => (
                            <option key={i} value={opt}>Option {String.fromCharCode(65 + i)}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="coding-question-form">
                      <input
                        className="question-text-input mb-sm"
                        placeholder="Problem Title"
                        value={q.title}
                        onChange={(e) => updateQuestion(q.id, 'title', e.target.value)}
                      />
                      <textarea
                        className="question-text-input mb-sm"
                        rows={3}
                        placeholder="Problem Description"
                        value={q.text}
                        onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                      />
                      <div className="mb-sm">
                        <label className="text-sm font-bold">Language</label>
                        <select
                          className="select-sm full-width mb-sm"
                          value={q.language || 'javascript'}
                          onChange={(e) => updateQuestion(q.id, 'language', e.target.value)}
                        >
                          <option value="javascript">JavaScript</option>
                          <option value="python">Python</option>
                          <option value="java">Java</option>
                        </select>
                        <label className="text-sm font-bold">Starter Code</label>
                        <div style={{ height: '200px', border: '1px solid #d1d5db', borderRadius: '4px' }}>
                          <Editor
                            height="100%"
                            defaultLanguage="javascript"
                            language={q.language || 'javascript'}
                            value={q.starterCode}
                            onChange={(value) => updateQuestion(q.id, 'starterCode', value)}
                            theme="light"
                            options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="form-actions flex-between-center">
              <button className="btn-secondary" onClick={() => setStep(1)}><FaArrowLeft /> Back</button>
              <button className="btn-primary" onClick={handleSave}>Finish & Save <FaSave /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamBuilder;