import React from 'react';
import { useAppStore } from '../lib/store';
import { db } from '../lib/supabase';
import { AIAnalysisResult, IssueCategory, IssueSeverity } from '../types';
import { CategoryBadge, CategoryIcon, SeverityBadge } from './StatusBadges';
import { 
  Camera, 
  MapPin, 
  Sparkles, 
  Upload, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  Info, 
  Layers, 
  RefreshCw,
  PlusCircle,
  ThumbsUp,
  FileText
} from 'lucide-react';

// Sample fallback images for quick demo testing
const DEMO_PRESETS = [
  {
    label: 'Pothole on Road',
    category: 'pothole' as IssueCategory,
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800',
    desc: 'Large pothole on main road causing severe traffic slowdown and tire damage hazard.'
  },
  {
    label: 'Water Leak',
    category: 'water_leak' as IssueCategory,
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&q=80&w=800',
    desc: 'Pressurized water pipe leaking heavily under sidewalk near market junction.'
  },
  {
    label: 'Broken Streetlight',
    category: 'streetlight' as IssueCategory,
    url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=800',
    desc: 'Streetlight out completely for 3 nights in a row near school pedestrian zone.'
  },
  {
    label: 'Fallen Tree Branch',
    category: 'tree' as IssueCategory,
    url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    desc: 'Heavy tree branch snapped blocking the primary sidewalk and bicycle path.'
  },
  {
    label: 'Overflowing Trash',
    category: 'garbage' as IssueCategory,
    url: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&q=80&w=800',
    desc: 'Public waste bin overflowing onto sidewalk creating bad smell and health hazard.'
  }
];

export const IssueReportForm: React.FC = () => {
  const { currentUser, setCurrentView, addToast, setSelectedIssueId } = useAppStore();

  const [imageUrl, setImageUrl] = React.useState<string>('');
  const [description, setDescription] = React.useState<string>('');
  const [category, setCategory] = React.useState<IssueCategory>('pothole');
  const [severity, setSeverity] = React.useState<IssueSeverity>('medium');
  const [address, setAddress] = React.useState<string>('402 Oak Street & 4th Ave');
  const [location, setLocation] = React.useState<{ lat: number; lng: number }>({ lat: 37.7780, lng: -122.4170 });
  const [selectedWardId, setSelectedWardId] = React.useState<string>('ward-1');

  // AI State
  const [isAiAnalyzing, setIsAiAnalyzing] = React.useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = React.useState<AIAnalysisResult | null>(null);

  // Duplicate Check Modal State
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [duplicateMatch, setDuplicateMatch] = React.useState<{
    isDuplicate: boolean;
    matchedIssueId?: string;
    matchedIssueTitle?: string;
    similarityScore: number;
    reason: string;
  } | null>(null);

  // Auto GPS Location detector
  const handleAutoGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setAddress(`GPS Pin (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
          addToast({ title: 'Location Detected', description: 'GPS coordinates auto-filled.', type: 'info' });
        },
        () => {
          addToast({ title: 'GPS Location', description: 'Using default city ward coordinates.', type: 'info' });
        }
      );
    }
  };

  // Trigger AI Analysis whenever image or description changes
  const runAiAnalysis = async (img: string, desc: string) => {
    if (!img && !desc) return;
    setIsAiAnalyzing(true);
    try {
      const res = await fetch('/api/ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: img, description: desc, latitude: location.lat, longitude: location.lng })
      });
      const data: AIAnalysisResult = await res.json();
      setAiAnalysis(data);

      if (data.category) setCategory(data.category);
      if (data.severity) setSeverity(data.severity);
      if (data.addressSuggestion) setAddress(data.addressSuggestion);

      addToast({
        title: 'AI Analysis Complete',
        description: `Classified as ${data.category.replace('_', ' ')} (${data.severity.toUpperCase()}).`,
        type: 'success'
      });
    } catch (err) {
      console.error('AI Analysis failed:', err);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImageUrl(result);
        runAiAnalysis(result, description);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectPreset = (preset: typeof DEMO_PRESETS[0]) => {
    setImageUrl(preset.url);
    setDescription(preset.desc);
    setCategory(preset.category);
    runAiAnalysis(preset.url, preset.desc);
  };

  // Submit Handler with Duplicate Match Logic
  const handleSubmitReport = async (forceNew: boolean = false) => {
    if (!description || !imageUrl) {
      addToast({ title: 'Missing Fields', description: 'Please provide an image and issue description.', type: 'warning' });
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Check for duplicates unless forced
      if (!forceNew) {
        const existingIssues = await db.getIssues();
        const activeIssues = existingIssues.filter(i => !['resolved', 'closed'].includes(i.status));

        const checkRes = await fetch('/api/ai/check-duplicate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            newIssue: { category, title: aiAnalysis?.title || description.slice(0, 40), description, latitude: location.lat, longitude: location.lng },
            existingIssues: activeIssues
          })
        });

        const dupResult = await checkRes.json();
        if (dupResult.isDuplicate && dupResult.matchedIssueId) {
          setDuplicateMatch(dupResult);
          setIsSubmitting(false);
          return; // Show Duplicate Confirmation Dialog
        }
      }

      // Step 2: Save as new issue
      const departments = await db.getDepartments();
      const matchedDept = departments.find(d => d.category === category) || departments[0];

      // SLA hours calculation
      const escalationRules = await db.getEscalationRules();
      const rule = escalationRules.find(r => r.category === category && r.severity === severity) || escalationRules[0];
      const slaHours = rule ? rule.hours_to_ward_escalation : 24;
      const slaDeadline = new Date(Date.now() + slaHours * 3600000).toISOString();

      const created = await db.createIssue({
        reporter_id: currentUser.id,
        reporter_name: currentUser.name,
        reporter_phone: currentUser.phone,
        title: aiAnalysis?.title || `${category.replace('_', ' ').toUpperCase()} Report`,
        description,
        category,
        severity,
        status: 'reported',
        image_url: imageUrl,
        latitude: location.lat,
        longitude: location.lng,
        address,
        department_id: matchedDept.id,
        ward_id: selectedWardId,
        sla_deadline: slaDeadline,
        ai_details: aiAnalysis ? {
          confidence: aiAnalysis.confidence,
          detectedObjects: aiAnalysis.extractedDetails,
          riskSummary: aiAnalysis.descriptionSummary,
          suggestedAction: 'Assigned to department dispatch crew'
        } : undefined
      });

      addToast({
        title: 'Issue Reported Successfully!',
        description: `Ticket #${created.id} created and routed to ${matchedDept.name}.`,
        type: 'success'
      });

      setSelectedIssueId(created.id);
      setCurrentView('my-reports');
    } catch (error: any) {
      console.error('Submit report error:', error);
      addToast({ title: 'Submission Failed', description: error.message || 'Error creating report.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Upvote Existing Duplicate Handler
  const handleConfirmDuplicate = async () => {
    if (!duplicateMatch?.matchedIssueId) return;
    setIsSubmitting(true);
    try {
      await db.incrementReportCount(duplicateMatch.matchedIssueId, currentUser.name);
      addToast({
        title: 'Duplicate Merged & Upvoted!',
        description: `Your report was merged into existing issue #${duplicateMatch.matchedIssueId}. Report count incremented.`,
        type: 'success'
      });
      setSelectedIssueId(duplicateMatch.matchedIssueId);
      setDuplicateMatch(null);
      setCurrentView('my-reports');
    } catch (e: any) {
      addToast({ title: 'Merge Error', description: e.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
            <PlusCircle className="w-5 h-5" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Submit Civic Issue Report</h1>
        </div>
        <p className="text-xs text-slate-600">
          Upload an issue photo. CivicFlow AI will auto-classify defect severity, estimate SLA resolution deadlines, and route to local authorities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Form Fields */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Quick Preset Selector for Demo */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" /> Quick Demo Presets
              </span>
              <span className="text-[11px] text-blue-600">Click to autofill test issue</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEMO_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 text-xs text-slate-700 hover:bg-blue-100 hover:border-blue-300 font-medium transition"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload Area */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Issue Photo / Evidence <span className="text-red-500">*</span>
            </label>
            
            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-300 group">
                <img src={imageUrl} alt="Uploaded issue preview" className="w-full h-64 object-cover" />
                <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <label className="cursor-pointer px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold shadow-lg">
                    Change Photo
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  <button 
                    type="button"
                    onClick={() => { setImageUrl(''); setAiAnalysis(null); }}
                    className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow-lg"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-slate-50 hover:bg-blue-50/50 transition">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                  <Camera className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-slate-800">Take Photo or Drag & Drop File</span>
                <span className="text-[11px] text-slate-500 mt-1">Supports PNG, JPG, WEBP up to 10MB</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => runAiAnalysis(imageUrl, description)}
              placeholder="Describe what you see, exact location details, hazards caused..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Location & GPS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Location / Address
              </label>
              <button
                type="button"
                onClick={handleAutoGPS}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5" /> Auto-Detect GPS
              </button>
            </div>
            
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Ward Area</label>
                <select
                  value={selectedWardId}
                  onChange={(e) => setSelectedWardId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                >
                  <option value="ward-1">Ward 1 - Central District</option>
                  <option value="ward-2">Ward 2 - North Riverside</option>
                  <option value="ward-3">Ward 3 - East Lake Park</option>
                  <option value="ward-4">Ward 4 - South Metro Heights</option>
                  <option value="ward-5">Ward 5 - West Ridge Industrial</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Coordinates</label>
                <div className="text-xs font-mono bg-slate-100 p-2.5 rounded-xl text-slate-600 truncate">
                  {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Category & Severity Overrides */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium bg-white"
              >
                <option value="pothole">Pothole / Road Surface</option>
                <option value="water_leak">Water Pipe Leak</option>
                <option value="waterlogging">Waterlogging / Flooding</option>
                <option value="streetlight">Streetlight Defect</option>
                <option value="tree">Fallen Tree / Branches</option>
                <option value="garbage">Garbage / Sanitation</option>
                <option value="traffic">Traffic Signal / Signage</option>
                <option value="construction">Construction Obstruction</option>
                <option value="other">Other Civic Defect</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Severity Priority</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium bg-white"
              >
                <option value="low">🟢 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🟠 High Priority</option>
                <option value="critical">🔴 Critical Hazard</option>
              </select>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="button"
            disabled={isSubmitting || !description || !imageUrl}
            onClick={() => handleSubmitReport(false)}
            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Duplicates & Submitting...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Submit Issue Ticket
              </>
            )}
          </button>

        </div>

        {/* AI Analysis Preview Card Sidebar */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="flex items-center gap-2 text-xs font-bold text-blue-400">
                <Sparkles className="w-4 h-4 text-blue-400" /> AI Analysis Card
              </span>
              {isAiAnalyzing && (
                <span className="text-[11px] text-amber-400 flex items-center gap-1 animate-pulse">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Analyzing image...
                </span>
              )}
            </div>

            {aiAnalysis ? (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 tracking-wider">Suggested Title</span>
                  <div className="font-bold text-sm text-white mt-0.5">{aiAnalysis.title}</div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Category</span>
                    <CategoryBadge category={aiAnalysis.category} className="mt-1" />
                  </div>
                  <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Severity</span>
                    <SeverityBadge severity={aiAnalysis.severity} className="mt-1" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-slate-400 tracking-wider">Extracted Details</span>
                  <ul className="mt-1 space-y-1 text-slate-300 font-mono text-[11px]">
                    {aiAnalysis.extractedDetails.map((detail, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-950/60 border border-blue-800/60 p-3 rounded-xl text-blue-200">
                  <div className="font-semibold text-[11px] mb-1">Impact & Routing Note</div>
                  <p className="text-[11px] text-blue-300">{aiAnalysis.descriptionSummary}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <Info className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Upload an issue photo or select a quick demo preset above to see live computer-vision defect extraction.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Duplicate Check Alert Dialog Modal */}
      {duplicateMatch && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-amber-600 bg-amber-50 p-3 rounded-2xl border border-amber-200">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">Similar Issue Detected Nearby</h3>
                <p className="text-xs text-amber-700">CivicFlow AI matched this report with an open ticket in your area.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900 text-sm">{duplicateMatch.matchedIssueTitle}</div>
              <p className="text-slate-600">{duplicateMatch.reason}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200">
                <span>Matched Ticket #{duplicateMatch.matchedIssueId}</span>
                <span className="font-mono text-amber-700 font-bold">{(duplicateMatch.similarityScore * 100).toFixed(0)}% Similarity</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleConfirmDuplicate}
                className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
              >
                <ThumbsUp className="w-4 h-4" />
                Upvote & Merge Report Count (+1)
              </button>

              <button
                type="button"
                onClick={() => { setDuplicateMatch(null); handleSubmitReport(true); }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
              >
                No, Submit as Separate New Ticket
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
