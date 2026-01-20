import React, { useState, useEffect } from 'react';
import { FaCertificate, FaSignature, FaSave, FaImage } from 'react-icons/fa';
import '../../styles/Dashboard.css';

const CertificateConfig = () => {
    const [config, setConfig] = useState({
        templateUrl: '',
        signatureUrl: '',
        authorityName: 'Director of Education',
        issuerName: 'Shnoor LMS'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setTimeout(() => {
            setConfig({
                templateUrl: 'https://via.placeholder.com/800x600.png?text=Certificate+BG',
                signatureUrl: 'https://via.placeholder.com/200x80.png?text=Signature',
                authorityName: 'Director of Education',
                issuerName: 'Shnoor LMS'
            });
            setLoading(false);
        }, 800);
    }, []);

    const handleSave = (e) => {
        e.preventDefault();
        alert("Certificate configuration saved successfully!");
    };

    if (loading) return <div className="p-8">Loading settings...</div>;

    return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <div className="form-box" style={{ maxWidth: '800px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div className="icon-circle yellow" style={{ margin: '0 auto 15px', width: '50px', height: '50px' }}><FaCertificate size={24} /></div>
                    <h2 className="form-header" style={{ border: 'none', padding: 0 }}>Certificate Configuration</h2>
                    <p style={{ color: '#6b7280' }}>Customize the certificates issued to students.</p>
                </div>

                <form onSubmit={handleSave}>
                    <div className="grid-2">
                        <div className="full-width form-group">
                            <label>Issuer Name</label>
                            <input
                                value={config.issuerName}
                                onChange={e => setConfig({ ...config, issuerName: e.target.value })}
                                placeholder="e.g. Shnoor Academy"
                            />
                        </div>
                        <div className="full-width form-group">
                            <label>Signing Authority Title</label>
                            <input
                                value={config.authorityName}
                                onChange={e => setConfig({ ...config, authorityName: e.target.value })}
                                placeholder="e.g. Program Director"
                            />
                        </div>
                    </div>

                    <div style={{ background: '#f9fafb', padding: '15px', borderRadius: '8px', marginTop: '20px', textAlign: 'center' }}>
                        <h4>Preview</h4>
                        <div style={{ width: '100%', maxWidth: '400px', height: '250px', margin: '0 auto', border: '4px solid #003366', position: 'relative', background: '#fff' }}>
                            <div style={{ position: 'relative', zIndex: 1, padding: '20px' }}>
                                <h3 style={{ fontFamily: 'serif', marginTop: '40px' }}>Certificate of Completion</h3>
                                <p>Awarded to <strong>Student Name</strong></p>
                                <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'flex-end', flexDirection: 'column', alignItems: 'flex-end' }}>
                                    <span style={{ fontFamily: 'cursive', fontSize: '1.2rem' }}>Signature Placeholder</span>
                                    <div style={{ borderTop: '1px solid #000', width: '100px', margin: '5px 0' }}></div>
                                    <small>{config.authorityName}</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="full-width form-actions" style={{ justifyContent: 'flex-end', marginTop: '30px' }}>
                        <button type="submit" className="btn-primary"><FaSave /> Save Configuration</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CertificateConfig;