import { useState } from "react";
import { FaExternalLinkAlt, FaPlayCircle } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import { getProjectVideoUrl, getVideoEmbed } from "../utils/videoEmbed";

const ProjectVideoEmbed = ({ project, className = "", showToggle = true }) => {
  const { t } = useLanguage();
  const [playingProjectId, setPlayingProjectId] = useState(null);

  const videoUrl = getProjectVideoUrl(project);
  const video = getVideoEmbed(videoUrl);
  if (!video) return null;

  const isPlaying = !showToggle || playingProjectId === project.id;
  const panelId = `project-video-${project.id}`;

  const toggleVideo = () => {
    setPlayingProjectId(isPlaying ? null : project.id);
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {t.portfolio.videoTitle}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {showToggle && (
            <button
              type="button"
              onClick={toggleVideo}
              aria-expanded={isPlaying}
              aria-controls={panelId}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <FaPlayCircle aria-hidden="true" />
              {isPlaying ? t.portfolio.hideVideo : t.portfolio.playVideo}
            </button>
          )}
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
          >
            <FaExternalLinkAlt aria-hidden="true" size={12} />
            {t.portfolio.openVideoInNewTab}
          </a>
        </div>
      </div>

      {isPlaying && (
        <div
          id={panelId}
          className="mt-4 aspect-video overflow-hidden rounded-xl bg-slate-900"
        >
          <iframe
            src={video.embedUrl}
            title={`${t.portfolio.videoTitle} ${project.name}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        </div>
      )}
    </div>
  );
};

export default ProjectVideoEmbed;
