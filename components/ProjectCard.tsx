
import React, { useRef, useState } from 'react';
import { ProjectIdea } from '../types';
import { 
  Globe, 
  Terminal, 
  Lightbulb, 
  Puzzle,
  Zap,
  ListOrdered,
  UserCheck,
  Users,
  Wrench,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Box,
  Copy,
  Check,
  Download,
  Bookmark,
  Loader2,
  XCircle
} from 'lucide-react';

interface ProjectCardProps {
  project: ProjectIdea;
  initialIsFavorite?: boolean;
  onToggleFavorite?: (project: ProjectIdea, shouldSave: boolean) => Promise<boolean>;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, initialIsFavorite = false, onToggleFavorite }) => {
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isDownloading, setIsDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCopy = async () => {
    const text = `
# ${project.title.toUpperCase()}
**Complexity**: ${project.complexity}
**Impact**: ${project.realWorldImpact}

## 📝 Overview
${project.shortDescription}

## 🧩 The Challenge
${project.problem}

## 💡 The Solution
${project.solution}

## 👥 Target Users
${project.targetUsers.map(u => `• ${u}`).join('\n')}

## 🚀 Key Features
${project.features.map(f => `• ${f}`).join('\n')}

## 🛠️ Technical Architecture
**Core Technologies**:
${project.techStack.map(t => `• ${t}`).join('\n')}

**Additional Tools & AI Integrations**:
${project.toolsAndAI.map(t => `• ${t}`).join('\n')}

## 🗺️ Implementation Roadmap
${project.implementationSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

## ✨ User Experience (UX) Recommendations
${project.userExperienceTips.map(t => `• ${t}`).join('\n')}

## 🛡️ Security Considerations
${project.security.map(s => `• ${s}`).join('\n')}

## ⚠️ Risk Assessment & Mitigation
${project.risks.map(r => `• ${r}`).join('\n')}

## 🔮 Future Scope & Limitations
${project.limitations.map(l => `• ${l}`).join('\n')}
    `.trim();
    
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleDownloadPDF = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(cardRef.current, {
        scale: 2.0, 
        useCORS: true,
        logging: false,
        backgroundColor: '#09090b', 
        onclone: (clonedDoc) => {
          const clonedEl = clonedDoc.querySelector('.project-card') as HTMLElement;
          if (clonedEl) {
            clonedEl.style.height = 'auto';
            clonedEl.style.maxHeight = 'none';
            clonedEl.style.overflow = 'visible';
            clonedEl.style.borderRadius = '0';
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.8);
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
        compress: true 
      });
      
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`${project.title.replace(/\s+/g, '_')}_Architecture_Spec.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF', err);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleBookmarkClick = async () => {
    const nextVal = !isFavorite;
    if (onToggleFavorite) {
      const success = await onToggleFavorite(project, nextVal);
      if (success !== false) {
        setIsFavorite(nextVal);
      }
    } else {
      setIsFavorite(nextVal);
    }
  };

  return (
    <div ref={cardRef} className="project-card animate-fade-in">
      <div className="card-header">
        <div className="card-title-row">
          <h3 className="card-title">{project.title}</h3>
          <div className="card-actions no-print">
            
            <div className="save-action-wrapper">
              <button 
                className={`action-btn bookmark-btn ${isFavorite ? 'active' : ''}`} 
                onClick={handleBookmarkClick} 
                title={isFavorite ? "Unsave Project" : "Save Project"}
              >
                <Bookmark size={18} fill={isFavorite ? "#ef4444" : "transparent"} />
                <span className="action-label" style={{ color: isFavorite ? '#ef4444' : 'inherit' }}>
                  {isFavorite ? 'Saved' : 'Save'}
                </span>
              </button>
            </div>

            <button className="action-btn" onClick={handleCopy} title="Copy Full Specification">
              {copied ? <Check size={16} color="#34d399" /> : <Copy size={16} />}
            </button>
            <button className="action-btn" onClick={handleDownloadPDF} disabled={isDownloading} title="Download Professional PDF">
              {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            </button>
            <span className="card-badge">{project.complexity}</span>
          </div>
        </div>
        <p className="card-desc">{project.shortDescription}</p>
      </div>

      <div className="card-content">
        <div className="grid-2-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
          <div>
            <div className="section-label" style={{ color: '#ef4444' }}>
              <Puzzle size={14} /> The Challenge
            </div>
            <p className="text-block">{project.problem}</p>
          </div>
          <div>
             <div className="section-label" style={{ color: '#3b82f6' }}>
              <Lightbulb size={14} /> The Solution
            </div>
            <p className="text-block">{project.solution}</p>
          </div>
        </div>

        <div className="section">
          <div className="section-label" style={{ color: '#ec4899' }}>
            <Users size={14} /> Target Users & Personas
          </div>
          <div className="persona-grid">
            {project.targetUsers?.map((user, i) => (
              <span key={i} className="persona-tag">
                {user}
              </span>
            ))}
          </div>
        </div>

        <div className="section">
          <div className="section-label" style={{ color: '#8b5cf6' }}>
            <Terminal size={14} /> Tech Architecture
          </div>
          <div className="tech-stack-grid" style={{ marginBottom: '1rem' }}>
            {project.techStack.map((tech, i) => (
              <span key={i} className="tech-pill">
                {tech}
              </span>
            ))}
          </div>
          
          <div className="section-label" style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 500 }}>
             <Wrench size={12} /> Suggested Apps, Tools & AI
          </div>
          <div className="tech-stack-grid">
            {project.toolsAndAI?.map((tool, i) => (
              <span key={i} className="tool-pill">
                {tool}
              </span>
            ))}
          </div>
        </div>

        <div className="section">
           <div className="section-label" style={{ color: '#f59e0b' }}>
            <Zap size={14} /> Key Features & Impact
          </div>
           <div className="feature-impact-box">
              <ul className="feature-list">
                {project.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <div className="impact-footer">
                 <Globe size={14} className="text-accent" />
                 <span>{project.realWorldImpact}</span>
              </div>
           </div>
        </div>

        <div className="section">
           <div className="section-label" style={{ color: '#06b6d4' }}>
            <UserCheck size={14} /> User Perspective & UX Tips
          </div>
           <div className="ux-box">
              {project.userExperienceTips?.map((tip, i) => (
                <div key={i} className="ux-item">
                  <span className="ux-bullet">•</span>
                  <span>{tip}</span>
                </div>
              ))}
           </div>
        </div>

        <div className="grid-2-col security-risk-container">
          <div className="security-col">
            <div className="section-label" style={{ color: '#10b981' }}>
              <ShieldCheck size={14} /> Security Considerations
            </div>
            <div className="security-box">
              <ul className="simple-list">
                {project.security?.map((sec, i) => (
                  <li key={i}>{sec}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="risk-col">
            <div className="section-label" style={{ color: '#f97316' }}>
              <AlertTriangle size={14} /> Risk Analysis
            </div>
             <div className="risk-box">
              <ul className="simple-list">
                {project.risks?.map((risk, i) => (
                  <li key={i}>{risk}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="section" style={{ marginTop: '3rem', clear: 'both' }}>
          <div className="section-label" style={{ color: '#6366f1' }}>
            <ListOrdered size={14} /> Implementation Roadmap
          </div>
          <div className="roadmap-container">
            {project.implementationSteps?.map((step, i) => (
              <div key={i} className="roadmap-step">
                <div className="step-number">{i + 1}</div>
                <div className="step-content">{step}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="section" style={{ marginBottom: 0 }}>
          <div className="section-label" style={{ color: '#71717a' }}>
            <TrendingUp size={14} /> Limitations & Future Improvements
          </div>
          <div className="future-box">
             {project.limitations?.map((item, i) => (
                <div key={i} className="future-item">
                   <Box size={14} className="future-icon"/>
                   <span>{item}</span>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
