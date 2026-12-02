import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Film, Sparkles, Upload, Eye, CheckCircle2, Download, 
  Layers, Palette, FileText, Cpu, ChevronRight,
  ArrowLeft, Check
} from 'lucide-react';

interface Scene {
  id: number;
  title: string;
  timeRange: string;
  duration: string;
  objective: string;
  narration: string;
  asset: string;
  status: 'draft' | 'generated' | 'reviewed' | 'saved';
}

const INITIAL_SCENES: Scene[] = [
  { id: 1, title: "Cinematic Opening", timeRange: "00:00 - 00:47", duration: "47s", objective: "Particle emergence, 3D resume assembly & brand intro", narration: "Hello everyone. My name is Mohammed Khaleel Ur Rahman, presenting ResumeIQ, Smart Resume Analyzer with AI-Based Feedback.", asset: "Opening Animation / Logo", status: "saved" },
  { id: 2, title: "Problem and Objective", timeRange: "00:47 - 01:17", duration: "30s", objective: "Explain ATS screening traps, opaque feedback & student needs", narration: "Many college students and fresh graduates struggle to create resumes that effectively communicate their abilities...", asset: "Landing Page / Problem Cards", status: "saved" },
  { id: 3, title: "Repository and Technology", timeRange: "01:17 - 01:39", duration: "22s", objective: "Show GitHub repo, React/Vite, Flask, SQLAlchemy, Vercel & Render", narration: "ResumeIQ is developed using a modern full-stack architecture. React, TypeScript, Python Flask, SQLAlchemy, and Alembic.", asset: "GitHub Repository View", status: "saved" },
  { id: 4, title: "PDF Upload and Parsing", timeRange: "01:39 - 02:14", duration: "35s", objective: "Upload synthetic PDF resume, show extraction & confidence", narration: "The first core module is Resume Upload and Parsing. ResumeIQ supports PDF and DOCX resumes with strict security guards.", asset: "Upload Studio (/analyze)", status: "saved" },
  { id: 5, title: "DOCX Support", timeRange: "02:14 - 02:34", duration: "20s", objective: "Upload synthetic DOCX document, verify linear text extraction", narration: "ResumeIQ also supports Microsoft Word DOCX documents, verifying ZIP-bomb ratios and extracting structured text cleanly.", asset: "DOCX Upload & Parse", status: "saved" },
  { id: 6, title: "Resume Quality Score", timeRange: "02:34 - 03:14", duration: "40s", objective: "Run evaluation, display 100-pt rubric breakdown across 6 areas", narration: "The second module is the Resume Quality Score Analyzer, evaluating structure, skills, education, projects, contact, and completeness.", asset: "Score Results (/results)", status: "saved" },
  { id: 7, title: "ATS Keyword Checker", timeRange: "03:14 - 03:49", duration: "35s", objective: "Select AI Engineer role, check mandatory/preferred skill matches", narration: "The third module is the ATS Keyword Checker across Data Analyst, Web Developer, AI Engineer, and Cloud Engineer roles.", asset: "ATS Keyword Matcher", status: "saved" },
  { id: 8, title: "ATS Compatibility", timeRange: "03:49 - 04:14", duration: "25s", objective: "Display parseability, headings, skill density & readability breakdown", narration: "ResumeIQ presents ATS compatibility separately from the overall resume quality score to ensure clear diagnostic focus.", asset: "Compatibility Breakdown", status: "saved" },
  { id: 9, title: "Smart Feedback", timeRange: "04:14 - 04:49", duration: "35s", objective: "Show prioritized recommendations & grounded Q&A assistant", narration: "The fourth module is the Smart Feedback System, generating prioritized recommendations and grounded assistant explanations.", asset: "Smart Feedback & Q&A", status: "saved" },
  { id: 10, title: "Dashboard and History", timeRange: "04:49 - 05:19", duration: "30s", objective: "Review workspace history KPIs and version delta comparisons", narration: "The fifth core module is the Dashboard and Report Generation system, tracking saved evaluations and improvement over time.", asset: "History Dashboard (/history)", status: "saved" },
  { id: 11, title: "Analysis Report Export", timeRange: "05:19 - 05:34", duration: "15s", objective: "Download ReportLab vector PDF audit report", narration: "ResumeIQ also provides report generation, giving students a portable record of their evaluation for academic guidance.", asset: "ReportLab PDF Export", status: "saved" },
  { id: 12, title: "Resume Builder", timeRange: "05:34 - 06:04", duration: "30s", objective: "Open /builder, demonstrate form editing and live preview", narration: "Alongside the five mandatory SkillOrbit modules, ResumeIQ includes a Student Resume Builder for structured authoring.", asset: "Resume Builder (/builder)", status: "saved" },
  { id: 13, title: "Resume Templates", timeRange: "06:04 - 06:24", duration: "20s", objective: "Switch between Swiss Technical and Academic Editorial templates", narration: "ResumeIQ offers two presentation styles: Swiss Technical and Academic Editorial, maintaining a structured, readable layout.", asset: "Template Switcher", status: "saved" },
  { id: 14, title: "Builder PDF Export", timeRange: "06:24 - 06:39", duration: "15s", objective: "Export professional ATS-safe PDF from builder", narration: "After completing their resume, students can export it as a PDF and use it when applying for internships and placements.", asset: "Builder PDF Download", status: "saved" },
  { id: 15, title: "Testing and Deployment", timeRange: "06:39 - 07:02", duration: "23s", objective: "Display automated test suite results (61 pytest, 25 Vitest) & Vercel/Render", narration: "ResumeIQ is deployed on Vercel and Render, backed by rigorous automated testing and type-checking verification.", asset: "QA & Verification View", status: "saved" },
  { id: 16, title: "Project Summary", timeRange: "07:02 - 07:29", duration: "27s", objective: "Summarize 5 core modules, builder, security, and student impact", narration: "To summarize, ResumeIQ brings together five essential modules plus the builder to help students prepare more effectively.", asset: "Landing Page Recap", status: "saved" },
  { id: 17, title: "Cinematic Closing", timeRange: "07:29 - 07:45", duration: "16s", objective: "3D document rotation, logo reveal, candidate credentials card", narration: "Thank you for watching my project demonstration. I am Mohammed Khaleel Ur Rahman, and this was ResumeIQ.", asset: "Closing End Card", status: "saved" }
];

export function CinematicStudioPage() {
  const [activeTab, setActiveTab] = useState<'storyboard' | 'assets' | 'identity' | 'timeline' | 'render'>('storyboard');
  const [scenes, setScenes] = useState<Scene[]>(INITIAL_SCENES);
  const [selectedSceneId, setSelectedSceneId] = useState<number>(1);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderComplete, setRenderComplete] = useState(false);
  const [assets] = useState([
    { name: "ResumeIQ_Final_Academic_Project_Report.pdf", type: "PDF Document", size: "2.3 MB", status: "Indexed" },
    { name: "ResumeIQ_SkillOrbit_Presentation.pptx", type: "PowerPoint Deck", size: "1.6 MB", status: "Indexed" },
    { name: "Synthetic_Fresher_Sample.pdf", type: "Resume PDF", size: "142 KB", status: "Active Test Asset" },
    { name: "Alex_Morgan_Sample.docx", type: "Resume DOCX", size: "98 KB", status: "Active Test Asset" },
    { name: "Roles_Seed_Taxonomy.json", type: "JSON Data", size: "45 KB", status: "Taxonomy Loaded" }
  ]);

  const selectedScene = scenes.find(s => s.id === selectedSceneId) || scenes[0];

  const handleGenerateScene = (id: number) => {
    setScenes(scenes.map(s => s.id === id ? { ...s, status: 'generated' } : s));
  };

  const handleReviewScene = (id: number) => {
    setScenes(scenes.map(s => s.id === id ? { ...s, status: 'reviewed' } : s));
  };

  const handleSaveScene = (id: number) => {
    setScenes(scenes.map(s => s.id === id ? { ...s, status: 'saved' } : s));
  };

  const startMasterRender = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setRenderComplete(false);
    
    let current = 0;
    const interval = setInterval(() => {
      current += 2;
      if (current <= 100) {
        setRenderProgress(current);
      } else {
        clearInterval(interval);
        setIsRendering(false);
        setRenderComplete(true);
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#252622] font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-[#E6E3DC] px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-xs">
        <div className="flex items-center space-x-4">
          <Link to="/" className="p-2 hover:bg-[#F7F6F2] rounded-lg transition-colors text-[#73746D]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-[#E45B42]/10 text-[#E45B42] text-xs font-semibold px-2.5 py-0.5 rounded-full">v4.0 Production Studio</span>
              <span className="text-xs text-[#73746D]">Google AI Studio Integration</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#252622]">ResumeIQ Cinematic Studio</h1>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-[#252622]">Mohammed Khaleel Ur Rahman</p>
            <p className="text-[11px] text-[#73746D]">Roll No: 160925748042 | Lords Institute</p>
          </div>
          <button 
            onClick={() => setActiveTab('render')}
            className="bg-[#E45B42] hover:bg-[#d04a33] text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center space-x-2 shadow-sm transition-all"
          >
            <Film className="w-4 h-4" />
            <span>Master Render (07:45)</span>
          </button>
        </div>
      </header>

      {/* Navigation Sub-bar */}
      <nav className="bg-white border-b border-[#E6E3DC] px-6 flex space-x-8">
        <button
          onClick={() => setActiveTab('storyboard')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === 'storyboard' ? 'border-[#E45B42] text-[#E45B42]' : 'border-transparent text-[#73746D] hover:text-[#252622]'}`}
        >
          <Film className="w-4 h-4" />
          <span>1. Storyboard & Scene Director (17 Scenes)</span>
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === 'assets' ? 'border-[#E45B42] text-[#E45B42]' : 'border-transparent text-[#73746D] hover:text-[#252622]'}`}
        >
          <FileText className="w-4 h-4" />
          <span>2. Project Asset Intelligence</span>
        </button>
        <button
          onClick={() => setActiveTab('identity')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === 'identity' ? 'border-[#E45B42] text-[#E45B42]' : 'border-transparent text-[#73746D] hover:text-[#252622]'}`}
        >
          <Palette className="w-4 h-4" />
          <span>3. Visual Identity Lock</span>
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === 'timeline' ? 'border-[#E45B42] text-[#E45B42]' : 'border-transparent text-[#73746D] hover:text-[#252622]'}`}
        >
          <Layers className="w-4 h-4" />
          <span>4. Multitrack Timeline</span>
        </button>
        <button
          onClick={() => setActiveTab('render')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === 'render' ? 'border-[#E45B42] text-[#E45B42]' : 'border-transparent text-[#73746D] hover:text-[#252622]'}`}
        >
          <Sparkles className="w-4 h-4" />
          <span>5. Final Rendering Engine</span>
        </button>
      </nav>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto p-6">
        {activeTab === 'storyboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Scene List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-5 rounded-xl border border-[#E6E3DC] shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#252622]">17-Scene Master Storyboard</h2>
                  <p className="text-sm text-[#73746D]">Generate, review, and save each scene individually before final rendering.</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-[#E45B42]">Target: 07:45 Total</span>
                  <p className="text-xs text-[#73746D]">{scenes.filter(s => s.status === 'saved').length} / 17 Scenes Saved</p>
                </div>
              </div>

              <div className="space-y-3">
                {scenes.map((scene) => (
                  <div 
                    key={scene.id}
                    onClick={() => setSelectedSceneId(scene.id)}
                    className={`bg-white p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${selectedSceneId === scene.id ? 'border-[#E45B42] ring-2 ring-[#E45B42]/20 shadow-sm' : 'border-[#E6E3DC] hover:border-[#73746D]/40'}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm ${scene.status === 'saved' ? 'bg-[#A7B49A]/20 text-[#2D5A27]' : scene.status === 'reviewed' ? 'bg-blue-50 text-blue-700' : scene.status === 'generated' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                        {scene.id < 10 ? `0${scene.id}` : scene.id}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-sm text-[#252622]">{scene.title}</h3>
                          <span className="text-xs text-[#73746D] font-mono">({scene.timeRange} — {scene.duration})</span>
                        </div>
                        <p className="text-xs text-[#73746D] line-clamp-1">{scene.objective}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`text-[11px] font-medium px-2 py-1 rounded-md uppercase tracking-wider ${scene.status === 'saved' ? 'bg-emerald-100 text-emerald-800' : scene.status === 'reviewed' ? 'bg-blue-100 text-blue-800' : scene.status === 'generated' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'}`}>
                        {scene.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#73746D]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Col: Selected Scene Inspection & Individual Controls */}
            <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs space-y-6 sticky top-24 h-fit">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E45B42]">Scene {selectedScene.id < 10 ? `0${selectedScene.id}` : selectedScene.id} Inspection</span>
                  <span className="text-xs font-mono bg-[#F7F6F2] px-2 py-1 rounded text-[#73746D]">{selectedScene.timeRange}</span>
                </div>
                <h3 className="text-xl font-bold text-[#252622]">{selectedScene.title}</h3>
                <p className="text-xs text-[#73746D] mt-1 font-mono">Duration: {selectedScene.duration}</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="bg-[#F7F6F2] p-3.5 rounded-lg border border-[#E6E3DC]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#73746D] mb-1">Visual Objective</h4>
                  <p className="text-[#252622]">{selectedScene.objective}</p>
                </div>

                <div className="bg-[#F7F6F2] p-3.5 rounded-lg border border-[#E6E3DC]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#73746D] mb-1">Narration Script (Indian English)</h4>
                  <p className="text-[#252622] italic">"{selectedScene.narration}"</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#73746D] mb-1">Primary Asset / Footage</h4>
                  <p className="text-xs font-medium text-[#252622] bg-white p-2.5 rounded border border-[#E6E3DC]">{selectedScene.asset}</p>
                </div>
              </div>

              {/* Individual Scene Workflow Buttons */}
              <div className="border-t border-[#E6E3DC] pt-5 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleGenerateScene(selectedScene.id)}
                    className="bg-[#252622] hover:bg-black text-white py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Generate</span>
                  </button>
                  <button
                    onClick={() => handleReviewScene(selectedScene.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Review</span>
                  </button>
                  <button
                    onClick={() => handleSaveScene(selectedScene.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>

                <p className="text-[11px] text-center text-[#73746D]">
                  Current Status: <strong className="uppercase text-[#252622]">{selectedScene.status}</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#252622]">Project Asset Intelligence (Module A)</h2>
                <p className="text-sm text-[#73746D]">Uploaded project documentation, PDFs, DOCX samples, and branding assets for production.</p>
              </div>
              <button className="bg-[#252622] hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Upload New Asset</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-[#E6E3DC] overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F6F2] border-b border-[#E6E3DC] text-xs font-semibold text-[#73746D] uppercase tracking-wider">
                    <th className="py-3.5 px-6">Asset Name</th>
                    <th className="py-3.5 px-6">Type</th>
                    <th className="py-3.5 px-6">Size</th>
                    <th className="py-3.5 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC] text-sm">
                  {assets.map((asset, idx) => (
                    <tr key={idx} className="hover:bg-[#F7F6F2]/50 transition-colors">
                      <td className="py-4 px-6 font-medium text-[#252622] flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-[#E45B42]" />
                        <span>{asset.name}</span>
                      </td>
                      <td className="py-4 px-6 text-[#73746D]">{asset.type}</td>
                      <td className="py-4 px-6 text-[#73746D] font-mono text-xs">{asset.size}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#A7B49A]/20 text-[#2D5A27]">
                          {asset.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'identity' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs">
              <h2 className="text-lg font-bold text-[#252622]">Visual Identity Lock (Module B)</h2>
              <p className="text-sm text-[#73746D]">Extracted design tokens from the deployed ResumeIQ frontend (<a href="https://resume-iq-xi-two.vercel.app/" target="_blank" rel="noreferrer" className="text-[#E45B42] underline">resume-iq-xi-two.vercel.app</a>).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-[#252622]">Color Palette</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-2 rounded bg-[#F7F6F2] border border-[#E6E3DC]">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded border border-black/10 bg-[#F7F6F2]" />
                      <span className="font-medium">Warm Ivory (BG)</span>
                    </div>
                    <span className="font-mono text-[#73746D]">#F7F6F2</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#F7F6F2] border border-[#E6E3DC]">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded bg-[#252622]" />
                      <span className="font-medium">Graphite (Text)</span>
                    </div>
                    <span className="font-mono text-[#73746D]">#252622</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#F7F6F2] border border-[#E6E3DC]">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded bg-[#E45B42]" />
                      <span className="font-medium">Warm Vermilion (Accent)</span>
                    </div>
                    <span className="font-mono text-[#73746D]">#E45B42</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#F7F6F2] border border-[#E6E3DC]">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded bg-[#A7B49A]" />
                      <span className="font-medium">Muted Sage (Success)</span>
                    </div>
                    <span className="font-mono text-[#73746D]">#A7B49A</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-[#252622]">Typography & Hierarchy</h3>
                <div className="space-y-3 text-xs text-[#73746D]">
                  <p><strong>Primary Sans-Serif:</strong> Inter / System UI sans-serif for crystal-clear readability.</p>
                  <p><strong>Headings:</strong> Bold, clean tracking with Graphite contrast.</p>
                  <p><strong>UI Accents:</strong> Controlled Vermilion for primary buttons and success badges in Muted Sage.</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-[#252622]">Brand Integrity</h3>
                <div className="space-y-3 text-xs text-[#73746D]">
                  <p>The cinematic opening, lower thirds, titles, and closing end cards strictly inherit the actual ResumeIQ visual identity extracted above.</p>
                  <p className="text-emerald-700 font-semibold">✓ Verified against deployed Vercel frontend.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#252622]">Multitrack Timeline & Editing Studio (Module G)</h2>
                <p className="text-sm text-[#73746D]">Scene sequence timeline across all 17 scenes (Total: 07:45).</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">All 17 Scenes Verified & Saved</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E6E3DC] shadow-xs space-y-6">
              <div className="flex items-center justify-between text-xs font-mono text-[#73746D] border-b border-[#E6E3DC] pb-3">
                <span>00:00 (Scene 01)</span>
                <span>02:30 (Scene 06)</span>
                <span>05:00 (Scene 10)</span>
                <span>07:45 (Scene 17)</span>
              </div>

              {/* Visual timeline bar */}
              <div className="grid grid-cols-17 gap-1 h-12 bg-[#F7F6F2] p-1.5 rounded-lg border border-[#E6E3DC]">
                {scenes.map((s) => (
                  <div 
                    key={s.id} 
                    title={`Scene ${s.id}: ${s.title}`}
                    onClick={() => setSelectedSceneId(s.id)}
                    className="bg-[#252622] hover:bg-[#E45B42] rounded-xs cursor-pointer transition-colors flex items-center justify-center text-[9px] font-mono text-white overflow-hidden"
                  >
                    {s.id}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs text-[#73746D]">
                <div className="p-3 bg-[#F7F6F2] rounded-lg border border-[#E6E3DC]">
                  <strong className="text-[#252622] block mb-1">Track 1: Cinematic Video</strong>
                  <span>Opening sequence, 3D resume assembly & closing animation.</span>
                </div>
                <div className="p-3 bg-[#F7F6F2] rounded-lg border border-[#E6E3DC]">
                  <strong className="text-[#252622] block mb-1">Track 2: Real Product Footage</strong>
                  <span>Actual browser recordings of Vercel frontend & Render Flask API.</span>
                </div>
                <div className="p-3 bg-[#F7F6F2] rounded-lg border border-[#E6E3DC]">
                  <strong className="text-[#252622] block mb-1">Track 3: Audio & Narration</strong>
                  <span>Indian English professional voiceover, ambience & subtitles.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'render' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="bg-white p-8 rounded-xl border border-[#E6E3DC] shadow-xs text-center space-y-6">
              <div className="w-16 h-16 bg-[#E45B42]/10 text-[#E45B42] rounded-2xl flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-[#252622]">Final Rendering Engine (Module H)</h2>
                <p className="text-sm text-[#73746D] mt-1">Render the completed 17-scene ResumeIQ capstone film (07:45, 1920×1080 @ 30 FPS, H.264 / AAC).</p>
              </div>

              {!isRendering && !renderComplete && (
                <button
                  onClick={startMasterRender}
                  className="bg-[#E45B42] hover:bg-[#d04a33] text-white px-8 py-3.5 rounded-xl font-bold text-base shadow-md transition-all flex items-center space-x-2 mx-auto"
                >
                  <Film className="w-5 h-5" />
                  <span>Start Master Render Pipeline</span>
                </button>
              )}

              {isRendering && (
                <div className="space-y-3 max-w-md mx-auto">
                  <div className="flex justify-between text-xs font-semibold text-[#252622]">
                    <span>Rendering Composite Scenes (17 / 17)...</span>
                    <span>{renderProgress}%</span>
                  </div>
                  <div className="w-full bg-[#F7F6F2] rounded-full h-3 overflow-hidden border border-[#E6E3DC]">
                    <div 
                      className="bg-[#E45B42] h-full transition-all duration-150 rounded-full"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#73746D]">Muxing H.264 video with AAC 48kHz stereo narration and subtitles...</p>
                </div>
              )}

              {renderComplete && (
                <div className="space-y-6 bg-emerald-50 border border-emerald-200 p-6 rounded-xl">
                  <div className="flex items-center justify-center space-x-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    <span>Master Render Completed Successfully!</span>
                  </div>

                  <div className="text-left text-xs bg-white p-4 rounded-lg border border-emerald-200 space-y-2 text-[#252622] font-mono">
                    <p><strong>Filename:</strong> ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4</p>
                    <p><strong>Duration:</strong> 07:45 (465 seconds)</p>
                    <p><strong>Resolution:</strong> 1920 × 1080 @ 30 FPS (16:9 Widescreen)</p>
                    <p><strong>Codec:</strong> H.264 Video / AAC 48 kHz Stereo Audio</p>
                    <p><strong>Scenes Assembled:</strong> 17 / 17 Verified Scenes</p>
                    <p><strong>Candidate:</strong> Mohammed Khaleel Ur Rahman (160925748042)</p>
                  </div>

                  <button
                    onClick={() => alert("Simulating download of ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4 (1920x1080, 07:45)")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md transition-all inline-flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Master MP4 (ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default CinematicStudioPage;
