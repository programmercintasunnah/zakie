import {
  FaExternalLinkAlt,
  FaFileAlt,
  FaGithub,
  FaImages,
  FaPlayCircle,
} from "react-icons/fa";
import { getProjectVideoUrl } from "../utils/videoEmbed";

const ProjectLinks = ({ project, hideVideo = false }) => {
  const links = [
    {
      key: "photoLink",
      label: "Photos",
      icon: FaImages,
      href: project?.photoLink,
    },
    {
      key: "videoLink",
      label: "Video",
      icon: FaPlayCircle,
      href: getProjectVideoUrl(project),
    },
    {
      key: "fileLink",
      label: "Files",
      icon: FaFileAlt,
      href: project?.fileLink,
    },
    { key: "github", label: "GitHub", icon: FaGithub, href: project?.github },
    {
      key: "demo",
      label: "Demo",
      icon: FaExternalLinkAlt,
      href: project?.demo,
    },
  ].filter(
    (link) => Boolean(link.href) && !(hideVideo && link.key === "videoLink")
  );

  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ key, label, icon: Icon, href }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
        >
          <Icon aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
};

export default ProjectLinks;
