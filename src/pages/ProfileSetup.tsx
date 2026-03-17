import { Navbar } from "@/components/sections/Navbar"
import { Button } from "@/components/ui/button"
import { 
  ArrowRight, ArrowLeft, Check, X, Upload, 
  CheckCircle2, Zap, Plus, Trash2, Lock, ExternalLink,
  AlertCircle
} from "lucide-react"
import { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"

export default function ProfileSetup() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState({
    fullName: '', college: '', degree: '',
    graduationYear: '', cgpa: '', phone: '',
    city: '', linkedin: '', github: '', portfolio: '',
    skills: [] as string[],
    experienceLevel: '',
    experienceDesc: '',
    certifications: [] as string[],
    targetRoles: [] as string[],
    jobTypes: [] as string[],
    locations: [] as string[],
    minStipend: 10000,
    platforms: ['Wellfound'] as string[],
    dailyCap: 5,
    fitThreshold: 70,
    blacklisted: [] as string[],
    resumeFile: null as File | null,
    resumeSummary: '',
    projects: [] as Array<{
      name: string, techStack: string,
      description: string, url: string
    }>
  });

  const [skillInput, setSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [companyInput, setCompanyInput] = useState('');
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [attemptedSteps, setAttemptedSteps] = useState<number[]>([]);

  const validateStep = (step: number) => {
    const newErrors: Record<string, boolean> = {};
    if (step === 1) {
      if (!profileData.fullName.trim()) newErrors.fullName = true;
      if (!profileData.college.trim()) newErrors.college = true;
      if (!profileData.degree.trim()) newErrors.degree = true;
      if (!profileData.graduationYear) newErrors.graduationYear = true;
      if (!profileData.city.trim()) newErrors.city = true;
    } else if (step === 2) {
      if (profileData.skills.length === 0) newErrors.skills = true;
      if (!profileData.experienceLevel) newErrors.experienceLevel = true;
    } else if (step === 3) {
      if (profileData.targetRoles.length === 0) newErrors.targetRoles = true;
      if (profileData.jobTypes.length === 0) newErrors.jobTypes = true;
    } else if (step === 4) {
      if (!profileData.resumeFile) newErrors.resumeFile = true;
    }
    
    setErrors(newErrors);
    setAttemptedSteps(prev => prev.includes(step) ? prev : [...prev, step]);
  };

  const handleNext = () => {
    validateStep(currentStep); // show warnings
    setCurrentStep(s => s + 1); // always navigate anyway
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setCurrentStep(s => s - 1);
    window.scrollTo(0, 0);
  };

  const handleComplete = () => {
    validateStep(currentStep);
    // Even if there are errors, continue to completion state per non-blocking requirement
    console.log("Profile:", profileData);
    setCurrentStep(5);
    window.scrollTo(0, 0);
  };

  const handleMultiAdd = (e: React.KeyboardEvent<HTMLInputElement>, field: 'skills' | 'certifications' | 'targetRoles' | 'locations' | 'blacklisted', inputValue: string, setInputState: (val: string) => void) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = inputValue.trim().replace(/^,+|,+$/g, '');
      if (val && !profileData[field].includes(val)) {
        setProfileData(prev => ({ ...prev, [field]: [...prev[field], val] }));
        setInputState('');
      } else if (profileData[field].includes(val)) {
        setInputState('');
      }
    }
  };

  const removeMultiItem = (field: 'skills' | 'certifications' | 'targetRoles' | 'locations' | 'blacklisted', item: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: prev[field].filter((i: string) => i !== item)
    }));
  };

  const addQuickChip = (field: 'skills' | 'certifications' | 'targetRoles' | 'locations' | 'blacklisted', item: string) => {
    if (!profileData[field].includes(item)) {
      setProfileData(prev => ({ ...prev, [field]: [...prev[field], item] }));
    }
  };

  const toggleJobType = (type: string) => {
    setProfileData(prev => ({
      ...prev,
      jobTypes: prev.jobTypes.includes(type)
        ? prev.jobTypes.filter(t => t !== type)
        : [...prev.jobTypes, type]
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf' && file.size <= 5 * 1024 * 1024) {
      setProfileData(prev => ({ ...prev, resumeFile: file }));
      setErrors(prev => { const newE = {...prev}; delete newE.resumeFile; return newE; });
    }
  };

  const steps = ["Identity", "Skills", "Preferences", "Resume"];

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-6">
          
          {currentStep < 5 && (
            <div className="flex items-center justify-between mb-8">
              {steps.map((label, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === currentStep;
                const isCompleted = stepNum < currentStep;
                
                return (
                  <div 
                    key={label} 
                    className="flex flex-col items-center relative z-10 cursor-pointer group"
                    onClick={() => setCurrentStep(stepNum)}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-300 ${
                      isCompleted ? 'bg-ink text-bg' : 
                      isActive ? 'bg-accent text-white' : 
                      'bg-surface border border-ink/15 text-inkMuted group-hover:ring-2 group-hover:ring-accent/30'
                    }`}>
                      {isCompleted ? <Check size={16} /> : <span className="font-mono text-sm">{stepNum}</span>}
                    </div>
                    <span className={`mt-2 font-mono text-xs uppercase tracking-widest ${
                      isActive || isCompleted ? 'text-ink' : 'text-inkMuted'
                    }`}>
                      {label}
                    </span>
                  </div>
                );
              })}
              
              <div className="absolute left-[15%] right-[15%] h-px flex -z-0 mt-[-24px]">
                 <div className={`h-px flex-1 transition-all duration-500 ${currentStep > 1 ? 'bg-accent' : 'bg-ink/10'}`} />
                 <div className={`h-px flex-1 transition-all duration-500 ${currentStep > 2 ? 'bg-accent' : 'bg-ink/10'}`} />
                 <div className={`h-px flex-1 transition-all duration-500 ${currentStep > 3 ? 'bg-accent' : 'bg-ink/10'}`} />
              </div>
            </div>
          )}

          {currentStep === 5 ? (
            <div className="rounded-2xl border border-ink/10 bg-surface p-8 py-20 text-center">
              <CheckCircle2 className="size-64 text-accent mx-auto mb-6 transition-transform duration-700 ease-out scale-100" />
              <div className="font-display font-900 text-5xl uppercase text-ink mb-3">PROFILE COMPLETE</div>
              <div className="font-body text-lg text-inkMuted mb-8">Your agent is ready to work.</div>
              <div className="flex items-center justify-center gap-4">
                <Button size="lg" className="bg-accent text-white font-display font-700 uppercase tracking-wide hover:bg-accentDark active:scale-95 text-base">
                  GO TO DASHBOARD <ArrowRight size={16} className="ml-2" />
                </Button>
                <Button variant="outline" size="lg" onClick={() => setCurrentStep(1)} className="font-display font-700 uppercase tracking-wide text-base">
                  EDIT PROFILE
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-ink/10 bg-surface p-8 shadow-sm">
              
              {currentStep === 1 && (
                <div>
                  <div className="font-mono text-xs text-accent uppercase tracking-widest mb-4">
                    // STEP 1 OF 4 — WHO ARE YOU
                  </div>
                  <h2 className="font-display font-900 text-3xl uppercase text-ink mb-2">
                    TELL US WHO YOU ARE
                  </h2>
                  <p className="font-body text-sm text-inkMuted mb-8">
                    Your basic details help ApplyOS represent you on every application.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="col-span-1 md:col-span-2">
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">FULL NAME *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Jyothiraditya Mamidala"
                        className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.fullName ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                        value={profileData.fullName}
                        onChange={e => {
                           setProfileData(p => ({ ...p, fullName: e.target.value }));
                           if (errors.fullName) setErrors(e => { const { fullName, ...rest } = e; return rest; });
                        }}
                      />
                      {errors.fullName && attemptedSteps.includes(currentStep) && (
                        <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          This field is required
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">COLLEGE *</label>
                      <input 
                        type="text" 
                        placeholder="CMR Engineering College"
                        className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.college ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                        value={profileData.college}
                        onChange={e => {
                          setProfileData(p => ({ ...p, college: e.target.value }));
                          if (errors.college) setErrors(e => { const { college, ...rest } = e; return rest; });
                        }}
                      />
                      {errors.college && attemptedSteps.includes(currentStep) && (
                        <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          This field is required
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">DEGREE & BRANCH *</label>
                      <input 
                        type="text" 
                        placeholder="BTech Information Technology"
                        className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.degree ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                        value={profileData.degree}
                        onChange={e => {
                          setProfileData(p => ({ ...p, degree: e.target.value }));
                          if (errors.degree) setErrors(e => { const { degree, ...rest } = e; return rest; });
                        }}
                      />
                      {errors.degree && attemptedSteps.includes(currentStep) && (
                        <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          This field is required
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">GRADUATION YEAR *</label>
                      <select 
                        className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink focus:outline-none transition-all duration-200 ${errors.graduationYear ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                        value={profileData.graduationYear}
                        onChange={e => {
                          setProfileData(p => ({ ...p, graduationYear: e.target.value }));
                          if (errors.graduationYear) setErrors(e => { const { graduationYear, ...rest } = e; return rest; });
                        }}
                      >
                        <option value="" disabled>Select Year</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                        <option value="2028">2028</option>
                        <option value="2029">2029</option>
                      </select>
                      {errors.graduationYear && attemptedSteps.includes(currentStep) && (
                        <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          This field is required
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">CGPA</label>
                      <input 
                        type="text" 
                        placeholder="8.8"
                        className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                        value={profileData.cgpa}
                        onChange={e => setProfileData(p => ({ ...p, cgpa: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">PHONE</label>
                      <input 
                        type="tel" 
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                        value={profileData.phone}
                        onChange={e => setProfileData(p => ({ ...p, phone: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">CITY *</label>
                      <input 
                        type="text" 
                        placeholder="Hyderabad"
                        className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.city ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                        value={profileData.city}
                        onChange={e => {
                          setProfileData(p => ({ ...p, city: e.target.value }));
                          if (errors.city) setErrors(e => { const { city, ...rest } = e; return rest; });
                        }}
                      />
                      {errors.city && attemptedSteps.includes(currentStep) && (
                        <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          This field is required
                        </p>
                      )}
                    </div>

                    <div className="col-span-1 md:col-span-2">
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">LINKEDIN</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-inkMuted">
                          <ExternalLink size={16} />
                        </div>
                        <input 
                          type="url" 
                          placeholder="linkedin.com/in/yourname"
                          className="w-full rounded-lg border border-ink/15 bg-bg pl-10 pr-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                          value={profileData.linkedin}
                          onChange={e => setProfileData(p => ({ ...p, linkedin: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">GITHUB</label>
                      <input 
                        type="url" 
                        placeholder="github.com/yourusername"
                        className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                        value={profileData.github}
                        onChange={e => setProfileData(p => ({ ...p, github: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">PORTFOLIO</label>
                      <input 
                        type="url" 
                        placeholder="yourportfolio.com (optional)"
                        className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                        value={profileData.portfolio}
                        onChange={e => setProfileData(p => ({ ...p, portfolio: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div>
                  <div className="font-mono text-xs text-accent uppercase tracking-widest mb-4">
                    // STEP 2 OF 4 — WHAT YOU KNOW
                  </div>
                  <h2 className="font-display font-900 text-3xl uppercase text-ink mb-8">
                    SKILLS & EXPERIENCE
                  </h2>
                  
                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">YOUR SKILLS *</label>
                    <p className="font-body text-xs text-inkMuted mb-2">Type a skill and press Enter or , to add</p>
                    
                    <div className={`min-h-[48px] flex flex-wrap gap-2 mb-3 rounded-lg border bg-bg p-2 transition-all duration-200 ${errors.skills ? 'border-red-400 focus-within:border-red-400 focus-within:ring-red-100' : 'border-transparent focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/10'}`}>
                      {profileData.skills.length === 0 && !skillInput && (
                        <span className="text-sm text-inkMuted/40 py-1.5 px-2">No skills added yet...</span>
                      )}
                      {profileData.skills.map(skill => (
                        <div key={skill} className="bg-accent/10 border border-accent/20 text-accent font-mono text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-2">
                          {skill}
                          <X size={12} className="cursor-pointer hover:text-accent/60" onClick={() => removeMultiItem('skills', skill)} />
                        </div>
                      ))}
                    </div>
                    
                    <input 
                      type="text" 
                      placeholder="React, Python, Machine Learning..."
                      className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.skills ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                      value={skillInput}
                      onChange={e => setSkillInput(e.target.value)}
                      onKeyDown={e => {
                        handleMultiAdd(e, 'skills', skillInput, setSkillInput);
                        if (errors.skills) setErrors(errs => { const { skills, ...rest } = errs; return rest; });
                      }}
                    />
                    
                    {errors.skills && attemptedSteps.includes(currentStep) && (
                      <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Add at least 1 skill
                      </p>
                    )}
                    
                    <div className="mt-4">
                      <div className="font-mono text-xs text-inkMuted/60 mb-2">QUICK ADD</div>
                      <div className="flex flex-wrap gap-2">
                        {["React", "Python", "FastAPI", "Node.js", "Machine Learning", "LLMs", "TypeScript", "SQL", "Docker", "GenAI"].map(chip => (
                          <div 
                            key={chip} 
                            onClick={() => {
                              addQuickChip('skills', chip);
                              if (errors.skills) setErrors(errs => { const { skills, ...rest } = errs; return rest; });
                            }}
                            className={`border border-ink/15 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                              profileData.skills.includes(chip) 
                                ? "opacity-30 pointer-events-none" 
                                : "cursor-pointer hover:border-accent hover:text-accent hover:bg-accent/5"
                            }`}
                          >
                            {chip}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-3">EXPERIENCE LEVEL *</label>
                    <div className="grid grid-cols-2 gap-3">
                      {["Fresher", "Intern Experience", "Part-time / Freelance", "Full-time Experience"].map(level => {
                        const isSelected = profileData.experienceLevel === level;
                        return (
                          <div 
                            key={level}
                            onClick={() => {
                              setProfileData(p => ({ ...p, experienceLevel: level }));
                              if (errors.experienceLevel) setErrors(e => { const { experienceLevel, ...rest } = e; return rest; });
                            }}
                            className={`rounded-xl p-4 transition-all cursor-pointer ${
                              isSelected 
                                ? "border border-accent bg-accent/5" 
                                : errors.experienceLevel 
                                  ? "border border-red-400 bg-red-50/50"
                                  : "border border-ink/10 bg-bg hover:border-ink/25"
                            }`}
                          >
                            <div className="font-display font-700 text-sm uppercase tracking-wide text-ink">{level}</div>
                            {level === "Fresher" && <div className="font-mono text-xs text-inkMuted mt-1">0 experience</div>}
                          </div>
                        )
                      })}
                    </div>
                    {errors.experienceLevel && attemptedSteps.includes(currentStep) && (
                      <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Select experience level
                      </p>
                    )}
                  </div>

                  {profileData.experienceLevel && profileData.experienceLevel !== "Fresher" && (
                     <div className="mb-8">
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1.5">DESCRIBE YOUR EXPERIENCE</label>
                       <textarea 
                        className="w-full rounded-lg border border-ink/15 bg-bg p-4 min-h-[90px] resize-none font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                        placeholder="e.g. Python Developer Intern at Codsoft — built automation scripts for 2 months"
                        value={profileData.experienceDesc}
                        onChange={e => setProfileData(p => ({ ...p, experienceDesc: e.target.value }))}
                      />
                     </div>
                  )}

                  <div>
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">CERTIFICATIONS</label>
                    <p className="font-body text-xs text-inkMuted mb-2">Type certification and press Enter</p>
                    
                    <div className="min-h-[48px] flex flex-wrap gap-2 mb-3">
                      {profileData.certifications.map(cert => (
                        <div key={cert} className="bg-accent/10 border border-accent/20 text-accent font-mono text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-2">
                          {cert}
                          <X size={12} className="cursor-pointer hover:text-accent/60" onClick={() => removeMultiItem('certifications', cert)} />
                        </div>
                      ))}
                    </div>
                    
                    <input 
                      type="text" 
                      placeholder="e.g. Google Cloud, AWS..."
                      className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                      value={certInput}
                      onChange={e => setCertInput(e.target.value)}
                      onKeyDown={e => handleMultiAdd(e, 'certifications', certInput, setCertInput)}
                    />
                    
                    <div className="mt-4">
                      <div className="font-mono text-xs text-inkMuted/60 mb-2">QUICK ADD</div>
                      <div className="flex flex-wrap gap-2">
                        {["Google Cloud", "AWS", "Anthropic MCP", "OCI AI Foundations", "Google ML", "McKinsey Forward"].map(chip => (
                          <div 
                            key={chip} 
                            onClick={() => addQuickChip('certifications', chip)}
                            className={`border border-ink/15 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                              profileData.certifications.includes(chip) 
                                ? "opacity-30 pointer-events-none" 
                                : "cursor-pointer hover:border-accent hover:text-accent hover:bg-accent/5"
                            }`}
                          >
                            {chip}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div>
                  <div className="font-mono text-xs text-accent uppercase tracking-widest mb-4">
                    // STEP 3 OF 4 — WHAT YOU WANT
                  </div>
                  <h2 className="font-display font-900 text-3xl uppercase text-ink mb-6">
                    JOB PREFERENCES
                  </h2>

                  <div className="rounded-xl bg-accent/8 border border-accent/20 p-4 mb-8 flex items-start gap-3">
                    <Zap className="size-6 text-accent flex-shrink-0 mt-0.5" />
                    <div className="font-body text-sm text-ink">
                      This is what ApplyOS uses to search and apply for you. Be specific — vague preferences lead to wrong applications.
                    </div>
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">TARGET ROLES *</label>
                    <p className="font-body text-xs text-inkMuted mb-2">Type a role and press Enter</p>
                    
                    <div className={`min-h-[48px] flex flex-wrap gap-2 mb-3 rounded-lg border bg-bg p-2 transition-all duration-200 ${errors.targetRoles ? 'border-red-400 focus-within:border-red-400 focus-within:ring-red-100' : 'border-transparent focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/10'}`}>
                      {profileData.targetRoles.length === 0 && !roleInput && (
                        <span className="text-sm text-inkMuted/40 py-1.5 px-2">No roles added yet...</span>
                      )}
                      {profileData.targetRoles.map(role => (
                        <div key={role} className="bg-accent/10 border border-accent/20 text-accent font-mono text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-2">
                          {role}
                          <X size={12} className="cursor-pointer hover:text-accent/60" onClick={() => removeMultiItem('targetRoles', role)} />
                        </div>
                      ))}
                    </div>
                    
                    <input 
                      type="text" 
                      placeholder="e.g. AI Intern..."
                      className={`w-full rounded-lg border bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none transition-all duration-200 ${errors.targetRoles ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-ink/15 focus:border-accent focus:ring-2 focus:ring-accent/10'}`}
                      value={roleInput}
                      onChange={e => setRoleInput(e.target.value)}
                      onKeyDown={e => {
                        handleMultiAdd(e, 'targetRoles', roleInput, setRoleInput);
                        if (errors.targetRoles) setErrors(errs => { const { targetRoles, ...rest } = errs; return rest; });
                      }}
                    />
                    
                    {errors.targetRoles && attemptedSteps.includes(currentStep) && (
                      <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Add at least 1 target role
                      </p>
                    )}
                    
                    <div className="mt-4">
                      <div className="font-mono text-xs text-inkMuted/60 mb-2">QUICK ADD</div>
                      <div className="flex flex-wrap gap-2">
                        {["AI Intern", "ML Intern", "GenAI Developer", "LLM Engineer", "SWE Intern", "Python Developer", "Full Stack Intern", "Data Science Intern"].map(chip => (
                          <div 
                            key={chip} 
                            onClick={() => {
                              addQuickChip('targetRoles', chip);
                              if (errors.targetRoles) setErrors(errs => { const { targetRoles, ...rest } = errs; return rest; });
                            }}
                            className={`border border-ink/15 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                              profileData.targetRoles.includes(chip) 
                                ? "opacity-30 pointer-events-none" 
                                : "cursor-pointer hover:border-accent hover:text-accent hover:bg-accent/5"
                            }`}
                          >
                            {chip}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-3">JOB TYPE *</label>
                    <div className={`flex flex-wrap gap-2 p-2 rounded-lg border ${errors.jobTypes ? 'border-red-400 bg-red-50/50' : 'border-transparent'}`}>
                      {["Internship", "Full-time", "Part-time", "Remote", "Hybrid", "On-site"].map(type => (
                        <div 
                          key={type}
                          onClick={() => {
                            toggleJobType(type);
                            if (errors.jobTypes) setErrors(e => { const { jobTypes, ...rest } = e; return rest; });
                          }}
                          className={`rounded-full px-4 py-2 font-mono text-xs transition-all cursor-pointer ${
                            profileData.jobTypes.includes(type)
                            ? "bg-ink text-bg border border-ink"
                            : "border border-ink/15 bg-bg text-inkMuted hover:border-ink/30"
                          }`}
                        >
                          {type}
                        </div>
                      ))}
                    </div>
                    {errors.jobTypes && attemptedSteps.includes(currentStep) && (
                      <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Select at least 1 job type
                      </p>
                    )}
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">PREFERRED LOCATIONS</label>
                    <p className="font-body text-xs text-inkMuted mb-2">Type a city and press Enter</p>
                    
                    <div className="min-h-[48px] flex flex-wrap gap-2 mb-3">
                      {profileData.locations.map(loc => (
                        <div key={loc} className="bg-accent/10 border border-accent/20 text-accent font-mono text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-2">
                          {loc}
                          <X size={12} className="cursor-pointer hover:text-accent/60" onClick={() => removeMultiItem('locations', loc)} />
                        </div>
                      ))}
                    </div>
                    
                    <input 
                      type="text" 
                      placeholder="e.g. Hyderabad..."
                      className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                      value={locationInput}
                      onChange={e => setLocationInput(e.target.value)}
                      onKeyDown={e => handleMultiAdd(e, 'locations', locationInput, setLocationInput)}
                    />
                    
                    <div className="mt-4">
                      <div className="font-mono text-xs text-inkMuted/60 mb-2">QUICK ADD</div>
                      <div className="flex flex-wrap gap-2">
                        {["Hyderabad", "Bangalore", "Mumbai", "Delhi", "Remote", "Pan India"].map(chip => (
                          <div 
                            key={chip} 
                            onClick={() => addQuickChip('locations', chip)}
                            className={`border border-ink/15 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                              profileData.locations.includes(chip) 
                                ? "opacity-30 pointer-events-none" 
                                : "cursor-pointer hover:border-accent hover:text-accent hover:bg-accent/5"
                            }`}
                          >
                            {chip}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-2">MINIMUM STIPEND / SALARY</label>
                      <div className="font-display font-900 text-2xl text-accent mb-3">
                        ₹{profileData.minStipend.toLocaleString('en-IN')} / month
                      </div>
                      <input 
                        type="range" 
                        min={0} max={100000} step={1000} 
                        value={profileData.minStipend}
                        onChange={e => setProfileData(p => ({ ...p, minStipend: parseInt(e.target.value) }))}
                        className="w-full h-1.5 rounded-full bg-ink/10 cursor-pointer appearance-none"
                        style={{ accentColor: '#E8520A' }}
                      />
                      <div className="flex justify-between mt-2 font-mono text-xs text-inkMuted">
                        <span>₹0</span>
                        <span>₹50,000</span>
                        <span>₹1,00,000</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-2">DAILY APPLICATION CAP</label>
                      <div className="font-display font-900 text-2xl text-ink mb-3">
                        {profileData.dailyCap} jobs / day
                      </div>
                      <input 
                        type="range" 
                        min={1} max={20} step={1} 
                        value={profileData.dailyCap}
                        onChange={e => setProfileData(p => ({ ...p, dailyCap: parseInt(e.target.value) }))}
                        className="w-full h-1.5 rounded-full bg-ink/10 cursor-pointer appearance-none"
                        style={{ accentColor: '#E8520A' }}
                      />
                      <p className="font-body text-xs text-inkMuted mt-2">We recommend starting with 5 to avoid platform flags</p>
                    </div>

                    <div className="col-span-1 md:col-span-2">
                       <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-2">FIT SCORE THRESHOLD</label>
                       <div className="font-display font-900 text-2xl text-ink mb-3">
                        {profileData.fitThreshold}+ / 100
                       </div>
                       <input 
                        type="range" 
                        min={50} max={95} step={5} 
                        value={profileData.fitThreshold}
                        onChange={e => setProfileData(p => ({ ...p, fitThreshold: parseInt(e.target.value) }))}
                        className="w-full h-1.5 rounded-full bg-ink/10 cursor-pointer appearance-none"
                        style={{ accentColor: '#E8520A' }}
                      />
                      <p className="font-body text-xs text-inkMuted mt-2">Jobs below this score are automatically skipped</p>
                    </div>
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-3">APPLY ON THESE PLATFORMS</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="border border-accent/30 bg-accent/5 rounded-xl p-4 flex items-center gap-3">
                         <Lock size={16} className="text-accent" />
                         <div className="font-display font-700 text-sm uppercase tracking-wide text-ink">Wellfound</div>
                      </div>
                      {["Internshala", "Unstop", "LinkedIn"].map(platform => (
                        <div key={platform} className="border border-ink/10 bg-bg rounded-xl p-4 flex items-center gap-3">
                          <input type="checkbox" disabled className="w-4 h-4" />
                          <div className="font-display font-700 text-sm uppercase tracking-wide text-ink">{platform}</div>
                          <div className="ml-auto bg-ink/8 text-inkMuted px-2 py-0.5 rounded-full font-mono text-xs">COMING SOON</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">BLACKLISTED COMPANIES (OPTIONAL)</label>
                    <p className="font-body text-xs text-inkMuted mb-2">Companies you never want to apply to</p>
                    
                    <div className="min-h-[48px] flex flex-wrap gap-2 mb-3">
                      {profileData.blacklisted.map(company => (
                        <div key={company} className="bg-accent/10 border border-accent/20 text-accent font-mono text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-2">
                          {company}
                          <X size={12} className="cursor-pointer hover:text-accent/60" onClick={() => removeMultiItem('blacklisted', company)} />
                        </div>
                      ))}
                    </div>
                    
                    <input 
                      type="text" 
                      placeholder="e.g. Infosys, TCS..."
                      className="w-full rounded-lg border border-ink/15 bg-bg px-4 h-11 font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                      value={companyInput}
                      onChange={e => setCompanyInput(e.target.value)}
                      onKeyDown={e => handleMultiAdd(e, 'blacklisted', companyInput, setCompanyInput)}
                    />
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div>
                  <div className="font-mono text-xs text-accent uppercase tracking-widest mb-4">
                    // STEP 4 OF 4 — YOUR PROOF OF WORK
                  </div>
                  <h2 className="font-display font-900 text-3xl uppercase text-ink mb-8">
                    RESUME & PROJECTS
                  </h2>

                  <div className="mb-8">
                    {!profileData.resumeFile ? (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all ${errors.resumeFile ? 'border-red-400 bg-red-50 hover:bg-red-50' : 'border-ink/20 hover:border-accent/40 hover:bg-accent/3'}`}
                      >
                        <Upload className={`size-16 mb-2 ${errors.resumeFile ? 'text-red-400 opacity-80' : 'text-inkMuted opacity-50'}`} />
                        <div className="font-display font-700 text-base uppercase text-ink text-center">DRAG YOUR RESUME HERE</div>
                        <div className="font-body text-sm text-inkMuted text-center">or click to browse</div>
                        <div className="font-mono text-xs text-inkMuted/50 text-center">PDF only · Max 5MB</div>
                      </div>
                    ) : (
                      <div className="border-2 border-green-300 bg-green-50/50 rounded-2xl p-6 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <CheckCircle2 className="size-10 text-green-600" />
                          <div className="font-mono text-sm text-ink">{profileData.resumeFile.name}</div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setProfileData(p => ({ ...p, resumeFile: null }))}>
                          Re-upload
                        </Button>
                      </div>
                    )}
                    <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
                    {errors.resumeFile && attemptedSteps.includes(currentStep) && (
                      <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Resume is required
                      </p>
                    )}
                  </div>

                  <div className="mb-8">
                    <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">RESUME SUMMARY</label>
                    <p className="font-body text-xs text-inkMuted mb-3">ApplyOS uses this to write cover letters that sound like you. Be honest and specific.</p>
                    <textarea 
                      className="w-full rounded-lg border border-ink/15 bg-bg p-4 min-h-[120px] resize-none font-body text-sm text-ink placeholder:text-inkMuted/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                      placeholder="BTech IT student skilled in React, Python, AI/ML. Built CareerOS using TinyFish API. Targeting AI/GenAI intern roles at product companies."
                      value={profileData.resumeSummary}
                      onChange={e => setProfileData(p => ({ ...p, resumeSummary: e.target.value.substring(0, 600) }))}
                    />
                    <div className={`font-mono text-xs text-right mt-1 ${profileData.resumeSummary.length > 500 ? 'text-accent' : 'text-inkMuted'}`}>
                      {profileData.resumeSummary.length} / 600
                    </div>
                  </div>

                  <div>
                     <label className="block font-display font-700 text-sm uppercase tracking-wide text-ink mb-1">YOUR PROJECTS</label>
                     <p className="font-body text-xs text-inkMuted mb-3">Add up to 5 projects. Shown in your applications.</p>

                     {profileData.projects.map((project, index) => (
                       <div key={index} className="border border-ink/10 rounded-xl p-5 bg-bg relative mb-3">
                         <Trash2 
                           className="absolute top-3 right-3 size-4 text-inkMuted/40 hover:text-red-500 cursor-pointer transition-colors"
                           onClick={() => setProfileData(p => ({ ...p, projects: p.projects.filter((_, i) => i !== index) }))}
                         />
                         
                         <div className="grid grid-cols-1 gap-4 mt-2">
                           <div>
                             <input 
                               type="text" 
                               placeholder="e.g. CareerOS"
                               className="w-full rounded-lg border border-ink/15 bg-white px-4 h-11 font-body text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                               value={project.name}
                               onChange={e => {
                                 const newP = [...profileData.projects];
                                 newP[index].name = e.target.value;
                                 setProfileData(p => ({ ...p, projects: newP }));
                               }}
                             />
                           </div>
                           <div>
                             <input 
                               type="text" 
                               placeholder="React, Python, TinyFish API, Gemini"
                               className="w-full rounded-lg border border-ink/15 bg-white px-4 h-11 font-body text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                               value={project.techStack}
                               onChange={e => {
                                 const newP = [...profileData.projects];
                                 newP[index].techStack = e.target.value;
                                 setProfileData(p => ({ ...p, projects: newP }));
                               }}
                             />
                           </div>
                           <div>
                             <input 
                               type="text" 
                               placeholder="What does it do in one sentence"
                               className="w-full rounded-lg border border-ink/15 bg-white px-4 h-11 font-body text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                               value={project.description}
                               onChange={e => {
                                 const newP = [...profileData.projects];
                                 newP[index].description = e.target.value;
                                 setProfileData(p => ({ ...p, projects: newP }));
                               }}
                             />
                           </div>
                           <div>
                             <input 
                               type="url" 
                               placeholder="github.com/... or live demo"
                               className="w-full rounded-lg border border-ink/15 bg-white px-4 h-11 font-body text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200"
                               value={project.url}
                               onChange={e => {
                                 const newP = [...profileData.projects];
                                 newP[index].url = e.target.value;
                                 setProfileData(p => ({ ...p, projects: newP }));
                               }}
                             />
                           </div>
                         </div>
                       </div>
                     ))}
                     
                     {profileData.projects.length < 5 && (
                       <Button 
                         variant="outline" 
                         className="w-full mt-2 font-display font-700 tracking-wide uppercase"
                         onClick={() => setProfileData(p => ({ ...p, projects: [...p.projects, { name: '', techStack: '', description: '', url: '' }] }))}
                       >
                         <Plus size={16} className="mr-2" /> ADD PROJECT
                       </Button>
                     )}
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="border-t border-ink/10 pt-6 mt-8 flex items-center justify-between">
                <div>
                  {currentStep > 1 ? (
                    <Button variant="outline" className="font-display font-700 tracking-wide" onClick={handleBack}>
                      <ArrowLeft size={16} className="mr-2" />
                      BACK
                    </Button>
                  ) : (
                    <div />
                  )}
                </div>
                
                {currentStep < 4 ? (
                  <Button className="bg-ink hover:bg-ink/80 text-white font-display font-700 tracking-wide px-8" onClick={handleNext}>
                    CONTINUE <ArrowRight size={16} className="ml-2" />
                  </Button>
                ) : (
                  <Button className="bg-accent hover:bg-accentDark text-white font-display font-700 tracking-wide px-8" onClick={handleComplete}>
                    COMPLETE PROFILE <CheckCircle2 size={16} className="ml-2" />
                  </Button>
                )}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  )
}
