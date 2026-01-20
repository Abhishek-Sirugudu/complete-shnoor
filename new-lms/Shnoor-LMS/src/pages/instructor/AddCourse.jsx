import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { FaPlus, FaVideo, FaFileAlt, FaArrowRight, FaArrowLeft, FaSave, FaCheck, FaTrash, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../../auth/firebase'; // Keep storage for file uploads
import api from '../../config/axios'; // ✅ Use secure API
import '../../styles/Dashboard.css';

const AddCourse = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editCourseId = searchParams.get('edit');

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    category: '',
    customCategory: '',
    status: 'draft',
    thumbnail_url: '', // Add thumbnail support if needed
    modules: []
  });

  const [moduleForm, setModuleForm] = useState({
    title: '',
    type: 'video',
    url: '', // This will map to content_url in backend
    duration: '',
    notes: '',
    pdfUrl: ''
  });

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [videoInputType, setVideoInputType] = useState('url');

  useEffect(() => {
    // If editing, load data. 
    // Ideally we should fetch from API if not passed in state, but assuming list passed it for now.
    // Or we could implement /api/courses/:id later.
    if (location.state?.courseData) {
      const data = location.state.courseData;
      setCourseData({
        title: data.title || '',
        description: data.description || '',
        category: data.category || '',
        customCategory: '',
        status: data.status || 'draft',
        thumbnail_url: data.thumbnail_url || '',
        modules: data.modules || [] // Note: backend modules structure is slightly different, might need mapping if reloading from DB
      });
    }
  }, [editCourseId, location.state]);

  const handleCourseChange = (e) => {
    const { name, value } = e.target;
    if (name === 'category') {
      if (value === 'custom') {
        setIsCustomCategory(true);
        setCourseData({ ...courseData, category: '' });
      } else {
        setIsCustomCategory(false);
        setCourseData({ ...courseData, category: value });
      }
    } else {
      setCourseData({ ...courseData, [name]: value });
    }
  };

  const handleModuleChange = (e) => {
    const { name, value } = e.target;
    setModuleForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (file, fieldName) => {
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      alert("File is too large. Max limit is 100MB.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Keep using Firebase Storage for large files (Videos/PDFs)
    const storageRef = ref(storage, `course_content/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(progress);
      },
      (error) => {
        console.error("Upload failed", error);
        alert("Upload failed.");
        setUploading(false);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setModuleForm(prev => ({ ...prev, [fieldName]: downloadURL }));
        setUploading(false);
        if (fieldName === 'url' && !moduleForm.title) {
          setModuleForm(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, "") }));
        }
      }
    );
  };

  const addModule = (e) => {
    e.preventDefault();
    if (!moduleForm.title || !moduleForm.url) return;

    const newModule = {
      id: Date.now().toString(), // Temp ID for UI
      ...moduleForm,
      duration: moduleForm.type === 'pdf' ? 0 : (moduleForm.duration || 0)
    };
    setCourseData(prev => ({
      ...prev,
      modules: [...prev.modules, newModule]
    }));
    setModuleForm({ title: '', type: 'video', url: '', duration: '', notes: '', pdfUrl: '' });
  };

  const removeModule = (id) => {
    setCourseData(prev => ({
      ...prev,
      modules: prev.modules.filter(m => m.id !== id)
    }));
  };

  const moveModule = (index, direction) => {
    const newModules = [...courseData.modules];
    const targetIndex = index + direction;
    if (targetIndex >= 0 && targetIndex < newModules.length) {
      const [movedModule] = newModules.splice(index, 1);
      newModules.splice(targetIndex, 0, movedModule);
      setCourseData(prev => ({ ...prev, modules: newModules }));
    }
  };

  const handleSubmit = async (statusOverride) => {
    setLoading(true);
    const finalCategory = isCustomCategory ? courseData.customCategory : courseData.category;

    // Construct Payload for Backend
    const payload = {
      courseId: editCourseId, // null if new
      title: courseData.title,
      description: courseData.description,
      category: finalCategory,
      thumbnail_url: courseData.thumbnail_url || 'https://placehold.co/600x400?text=Course',
      status: statusOverride,
      modules: courseData.modules.map((m) => ({
        title: m.title,
        type: m.type,
        url: m.url, // Controller expects 'url' but might map to content_url
        duration: m.duration
      }))
    };

    try {
      // ✅ Send to Node Backend
      await api.post('/courses', payload);
      alert(`Course ${statusOverride === 'pending' ? 'Submitted' : 'Saved'} Successfully!`);
      navigate('/instructor/courses');
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save course. " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Processing...</div>;

  return (
    <div className="form-container">
      <div className="form-box full-width">
        <div className="stepper-header">
          <h3 className="form-header mb-0">{editCourseId ? 'Edit Course' : 'Create New Course'}</h3>
          <div className="text-sm text-gray-500">Step {step} of 3</div>
        </div>

        <div className="stepper-progress">
          {[1, 2, 3].map(s => <div key={s} className={`stepper-bar ${step >= s ? 'active' : ''}`}></div>)}
        </div>

        {step === 1 && (
          <div className="grid-2">
            <div className="full-width form-group">
              <label>Course Title <span className="text-red-500">*</span></label>
              <input name="title" value={courseData.title} onChange={handleCourseChange} placeholder="e.g. Mastering React.js" />
            </div>
            <div className="full-width form-group">
              <label>Description</label>
              <textarea name="description" value={courseData.description} onChange={handleCourseChange} rows="4" placeholder="Course overview..." />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={isCustomCategory ? 'custom' : courseData.category} onChange={handleCourseChange}>
                <option value="">Select Category</option>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Business">Business</option>
                <option value="custom">+ Add New</option>
              </select>
            </div>
            {isCustomCategory && (
              <div className="form-group">
                <label>New Category Name</label>
                <input name="customCategory" value={courseData.customCategory} onChange={handleCourseChange} placeholder="e.g. Cyber Security" />
              </div>
            )}
            <div className="full-width form-actions">
              <button className="btn-primary" onClick={() => setStep(2)} disabled={!courseData.title}>Next: Content <FaArrowRight /></button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="module-card">
              <h4 className="mt-0 mb-sm">Add Module</h4>
              <div className="grid-2">
                <div className="form-group full-width">
                  <label>Title</label>
                  <input name="title" value={moduleForm.title} onChange={handleModuleChange} placeholder="Module Title" />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select name="type" value={moduleForm.type} onChange={handleModuleChange}>
                    <option value="video">Video</option>
                    <option value="pdf">PDF Document</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Source</label>
                  <div className="flex-center-gap mb-sm" style={{ justifyContent: 'flex-start' }}>
                    <button className={`btn-sm ${videoInputType === 'url' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setVideoInputType('url')}>Link</button>
                    <button className={`btn-sm ${videoInputType === 'upload' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setVideoInputType('upload')}>Upload</button>
                  </div>
                  {videoInputType === 'url' ? (
                    <input name="url" value={moduleForm.url} onChange={handleModuleChange} placeholder="URL" />
                  ) : (
                    <div className="upload-box">
                      <input type="file" onChange={(e) => handleFileUpload(e.target.files[0], 'url')} disabled={uploading} />
                      {uploading && <div className="text-xs">{uploadProgress}% Uploading...</div>}
                    </div>
                  )}
                </div>
                <div className="full-width">
                  <button className="btn-secondary w-100" onClick={addModule} disabled={!moduleForm.title || !moduleForm.url}><FaPlus /> Add Module</button>
                </div>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead><tr><th>Type</th><th>Title</th><th>Actions</th></tr></thead>
                <tbody>
                  {courseData.modules.map((m, idx) => (
                    <tr key={m.id}>
                      <td>{m.type === 'video' ? <FaVideo /> : <FaFileAlt />}</td>
                      <td>{m.title}</td>
                      <td>
                        <div className="flex-center-gap">
                          <button className="btn-icon" onClick={() => moveModule(idx, -1)}><FaArrowUp /></button>
                          <button className="btn-icon" onClick={() => moveModule(idx, 1)}><FaArrowDown /></button>
                          <button className="btn-icon delete" onClick={() => removeModule(m.id)}><FaTrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="form-actions flex-between-center">
              <button className="btn-secondary" onClick={() => setStep(1)}><FaArrowLeft /> Back</button>
              <button className="btn-primary" onClick={() => setStep(3)}>Next: Review <FaArrowRight /></button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="review-section">
              <p><strong>Title:</strong> {courseData.title}</p>
              <p><strong>Modules:</strong> {courseData.modules.length}</p>
            </div>
            <div className="form-actions flex-between-center">
              <button className="btn-secondary" onClick={() => setStep(2)}><FaArrowLeft /> Back</button>
              <div className="flex-center-gap">
                <button className="btn-secondary" onClick={() => handleSubmit('draft')}><FaSave /> Save Draft</button>
                <button className="btn-primary" onClick={() => handleSubmit('pending')}><FaCheck /> Submit</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddCourse;