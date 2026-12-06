import { useState } from "react";
import { FaImages, FaPlayCircle } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import { getProjectVideoUrl, getVideoEmbed } from "../utils/videoEmbed";
import ProjectImageCarousel, { getProjectImages } from "./ProjectImageCarousel";
import ProjectVideoEmbed from "./ProjectVideoEmbed";

const ProjectMediaTabs = ({
  project,
  variant = "featured",
  className = "",
}) => {
  const { t } = useLanguage();
  const [tabState, setTabState] = useState({
    projectKey: project?.id,
    tab: "images",
  });

  const images = getProjectImages(project);
  const video = getVideoEmbed(getProjectVideoUrl(project));
  const hasImages = images.length > 0;
  const hasVideo = Boolean(video);

  if (!hasImages && !hasVideo) return null;

  if (hasImages && !hasVideo) {
    return (
      <div className={className}>
        <ProjectImageCarousel project={project} variant={variant} />
      </div>
    );
  }

  if (!hasImages && hasVideo) {
    return (
      <div className={className}>
        <ProjectVideoEmbed project={project} />
      </div>
    );
  }

  const activeTab =
    tabState.projectKey === project?.id ? tabState.tab : "images";

  const setActiveTab = (tab) => {
    setTabState({ projectKey: project?.id, tab });
  };

  const tabs = [
    {
      key: "images",
      label: t.portfolio.mediaTabImages,
      icon: <FaImages aria-hidden="true" />,
    },
    {
      key: "video",
      label: t.portfolio.mediaTabVideo,
      icon: <FaPlayCircle aria-hidden="true" />,
    },
  ];

  const handleTabKeyDown = (event, index) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;

    event.preventDefault();

    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.key);
    event.currentTarget.parentElement
      ?.querySelector(`#project-media-tab-${project?.id}-${nextTab.key}`)
      ?.focus();
  };

  return (
    <div className={className}>
      <div className="mb-4 flex justify-start">
        <div
          role="tablist"
          aria-label={t.portfolio.mediaTablistLabel}
          className="inline-flex gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/70"
        >
          {tabs.map((tab, index) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`project-media-tab-${project?.id}-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`project-media-panel-${project?.id}-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  isSelected
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`project-media-panel-${project?.id}-${activeTab}`}
        aria-labelledby={`project-media-tab-${project?.id}-${activeTab}`}
        tabIndex={0}
        className="focus:outline-none"
      >
        {activeTab === "images" ? (
          <ProjectImageCarousel project={project} variant={variant} />
        ) : (
          <ProjectVideoEmbed project={project} showToggle={false} />
        )}
      </div>
    </div>
  );
};

export default ProjectMediaTabs;
