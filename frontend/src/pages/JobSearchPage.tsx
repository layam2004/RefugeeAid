import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { jobsAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import type { JobResult } from '../types';

// User/Refugee only. Skills are required; resume upload is entirely optional.
const JobSearchPage: React.FC = () => {
  const { t } = useLanguage();
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [resume, setResume] = useState<File | null>(null);
  const [jobs, setJobs] = useState<JobResult[]>([]);
  const [liveResultsCount, setLiveResultsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s]);
    setSkillInput('');
  };

  const removeSkill = (s: string) => setSkills(prev => prev.filter(k => k !== s));

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobsAPI.search(skills, resume);
      setJobs(res.data.jobs);
      setLiveResultsCount(res.data.liveResultsCount ?? res.data.jobs.filter(j => !j.isExternalSearchLink).length);
      setSearched(true);
    } catch {
      setError(t('jobs.searchFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="bg-primary text-white py-10">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="font-serif text-3xl font-bold">{t('jobs.title')}</h1>
          <p className="text-sm mt-1 text-red-100">{t('jobs.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6">
        <div className="card p-6 h-fit">
          <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">{t('jobs.yourSkills')}</label>
          <div className="flex gap-2 mb-2">
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
              className="input-field"
              placeholder={t('jobs.skillsPlaceholder')}
            />
            <button type="button" onClick={addSkill} className="btn-secondary">{t('jobs.add')}</button>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {skills.map(s => (
              <span key={s} className="text-xs bg-gray-100 border border-gray-300 px-2 py-1 flex items-center gap-1">
                {s}
                <button onClick={() => removeSkill(s)} className="text-gray-500 hover:text-red-600">×</button>
              </span>
            ))}
            {skills.length === 0 && <p className="text-xs text-gray-400">{t('jobs.skillsHint')}</p>}
          </div>

          <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">{t('jobs.resumeOptional')}</label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={e => setResume(e.target.files?.[0] || null)}
            className="text-xs mb-4 w-full"
          />
          {resume && <p className="text-xs text-gray-500 mb-4">{t('jobs.selected')} {resume.name}</p>}

          <button onClick={handleSearch} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('jobs.searching')}</> : t('jobs.searchJobs')}
          </button>
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </div>

        <div className="md:col-span-2">
          <div className="space-y-3">
            {searched && !loading && jobs.length > 0 && liveResultsCount === 0 && (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 text-xs mb-1">
                {t('jobs.noLiveMatch')}
              </div>
            )}
            {jobs.map(job => (
              <div key={job.id} className={`card p-4 ${job.isExternalSearchLink ? 'border-l-4 border-gray-300' : ''}`}>
                <div className="flex items-start justify-between gap-2 mb-1 flex-wrap">
                  <h3 className="font-bold text-charcoal">{job.title}</h3>
                  <div className="flex gap-1 flex-wrap">
                    {typeof job.matchScore === 'number' && (
                      <span className="text-xs bg-green-100 text-green-800 border border-green-300 px-2 py-0.5 font-bold">
                        🤖 {job.matchScore}{t('jobs.matchSuffix')}
                      </span>
                    )}
                    <span className="text-xs bg-gray-100 border border-gray-300 px-2 py-0.5">{job.jobType}</span>
                    <span className="text-xs bg-primary/10 text-primary border border-primary/30 px-2 py-0.5 font-bold">{job.source}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mb-2">{job.company} · {job.location}</p>
                <p className="text-sm text-charcoal mb-3">{job.description}</p>
                <a href={job.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline font-bold">
                  {job.isExternalSearchLink ? `${t('jobs.searchOnPrefix')} ${job.source} →` : t('jobs.viewApply')}
                </a>
              </div>
            ))}
            {searched && jobs.length === 0 && !loading && (
              <div className="card p-12 text-center text-gray-400">
                <div className="text-5xl mb-4">🔍</div>
                <p>{t('jobs.noResults')}</p>
              </div>
            )}
            {!searched && !loading && (
              <div className="card p-12 text-center text-gray-400">
                <div className="text-5xl mb-4">💼</div>
                <p>{t('jobs.emptyPrompt')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSearchPage;
