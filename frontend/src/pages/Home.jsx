import React, { useContext } from "react";
import { PortfolioContext } from "../App";
import Navbar from "../components/Navbar.jsx";
import Hero from "../components/Hero.jsx";
import { AboutSection, EducationSection, ExperienceSection } from "../components/About.jsx";
import Projects from "../components/Projects.jsx";
import Skills from "../components/Skills.jsx";
import Achievements from "../components/Achievements.jsx";
import CustomSection from "../components/CustomSection.jsx";
import Contact from "../components/Contact.jsx";
import Footer from "../components/Footer.jsx";
import ScrollProgress from "../components/ScrollProgress.jsx";

function Home() {
  const { portfolioData } = useContext(PortfolioContext);

  const sectionOrder = [...(portfolioData.sections || [])]
    .filter((s) => s.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const customMap = new Map(
    (portfolioData.customSections || []).map((cs) => [cs.id, cs])
  );

  const renderedIds = new Set();

  const renderSection = (sec, index) => {
    renderedIds.add(sec.id);
    if (sec.type === "hero") return <Hero key={sec.id} meta={sec} />;
    if (sec.type === "about") return <AboutSection key={sec.id} meta={sec} />;
    if (sec.type === "education") {
      return <EducationSection key={sec.id} meta={sec} />;
    }
    if (sec.type === "experience") {
      return <ExperienceSection key={sec.id} meta={sec} />;
    }
    if (sec.type === "projects") return <Projects key={sec.id} meta={sec} />;
    if (sec.type === "skills") return <Skills key={sec.id} meta={sec} />;
    if (sec.type === "achievements") {
      return <Achievements key={sec.id} meta={sec} />;
    }
    if (sec.type === "contact") return <Contact key={sec.id} meta={sec} />;

    const customSec = customMap.get(sec.id);
    if (customSec) {
      return (
        <CustomSection
          key={customSec.id}
          section={customSec}
          isAlt={index % 2 === 0}
        />
      );
    }
    return null;
  };

  const extraCustomSections = (portfolioData.customSections || []).filter(
    (cs) => cs.visible !== false && !renderedIds.has(cs.id)
  );

  return (
    <>
      <ScrollProgress />
      <Navbar visible={true} />
      <main>
        {sectionOrder.map((sec, idx) => renderSection(sec, idx))}
        {extraCustomSections.map((cs, idx) => (
          <CustomSection
            key={cs.id}
            section={cs}
            isAlt={idx % 2 === 0}
          />
        ))}
      </main>
      <Footer />
    </>
  );
}

export default Home;
