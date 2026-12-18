import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import type { Certificate, ProjectWithRelations } from '@anojan/shared';
import { usePortfolioData } from './hooks/usePortfolioData';
import { Navbar, type NavItem } from './components/Navbar';
import { SeoHead } from './components/SeoHead';
import { CvModal } from './components/CvModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CertificateModal } from './components/CertificateModal';
import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { EducationSection } from './sections/EducationSection';
import { SkillsSection } from './sections/SkillsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { CertificatesSection } from './sections/CertificatesSection';
import { MilestonesSection } from './sections/MilestonesSection';
import { ContactSection } from './sections/ContactSection';
import { Footer } from './sections/Footer';

const queryClient = new QueryClient();

export function PortfolioPage() {
  const { data, isLoading, isError, refetch } = usePortfolioData();
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('portfolio-theme') as 'dark' | 'light') || 'dark';
  });
  const [cvOpen, setCvOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectWithRelations | null>(null);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="space-y-4 w-full max-w-3xl animate-pulse">
          <div className="h-6 w-48 rounded bg-sky-500/20" />
          <div className="h-14 w-3/4 rounded bg-sky-500/15" />
          <div className="h-4 w-full rounded bg-sky-500/10" />
          <div className="h-4 w-2/3 rounded bg-sky-500/10" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass-panel rounded-xl p-8 max-w-md space-y-4">
          <h1 className="font-display text-xl font-bold">Unable to load portfolio</h1>
          <p className="text-sm opacity-75">Please check your connection and try again.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="bg-sky-600 hover:bg-sky-500 text-white px-5 py-2 rounded-lg text-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const {
    profile,
    settings,
    socials,
    education,
    skillCategories,
    projectCategories,
    projects,
    experience,
    certificates,
    milestones,
    activeResume,
  } = data;

  const vis = settings.section_visibility ?? {};
  const timelineMilestones = milestones.filter((m) => m.milestone_type === 'timeline');
  const statMilestones = milestones.filter((m) => m.milestone_type === 'stat');
  const totalSkillsCount = skillCategories.reduce((acc, c) => acc + c.skills.length, 0);

  const navItems: NavItem[] = [
    vis.about !== false && { id: 'about', label: 'About' },
    vis.education !== false && education.length > 0 && { id: 'education', label: 'Education' },
    vis.skills !== false && skillCategories.length > 0 && { id: 'skills', label: 'Skills' },
    vis.projects !== false && projects.length > 0 && { id: 'projects', label: 'Projects' },
    vis.experience !== false && experience.length > 0 && { id: 'experience', label: 'Experience' },
    vis.certificates !== false && certificates.length > 0 && { id: 'certificates', label: 'Certificates' },
    vis.contact !== false && { id: 'contact', label: 'Contact' },
  ].filter(Boolean) as NavItem[];

  const computedStats = [
    { label: 'Published Projects', value: projects.length },
    { label: 'Technical Skills', value: totalSkillsCount },
    ...(certificates.length > 0 ? [{ label: 'Certificates', value: certificates.length }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SeoHead profile={profile} settings={settings} socials={socials} />
      <Navbar
        brandName={settings.brand_name || profile.initials}
        items={navItems}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        email={profile.email}
      />

      <main className="flex-1">
        {vis.hero !== false && (
          <HeroSection
            profile={profile}
            socials={socials}
            activeResume={activeResume}
            projectCount={projects.length}
            skillDomainCount={skillCategories.length}
            onOpenCv={() => setCvOpen(true)}
          />
        )}
        {vis.about !== false && <AboutSection profile={profile} timeline={timelineMilestones} />}
        {vis.education !== false && <EducationSection education={education} />}
        {vis.skills !== false && <SkillsSection categories={skillCategories} />}
        {vis.projects !== false && (
          <ProjectsSection
            projects={projects}
            categories={projectCategories}
            onSelectProject={setSelectedProject}
          />
        )}
        {vis.experience !== false && <ExperienceSection experience={experience} />}
        {vis.certificates !== false && (
          <CertificatesSection certificates={certificates} onSelectCertificate={setSelectedCert} />
        )}
        {vis.milestones !== false && (
          <MilestonesSection statMilestones={statMilestones} computedStats={computedStats} />
        )}
        {vis.contact !== false && <ContactSection profile={profile} socials={socials} />}
      </main>

      <Footer settings={settings} socials={socials} />

      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} resume={activeResume} />
      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <PortfolioPage />
      </QueryClientProvider>
    </MotionConfig>
  );
}
