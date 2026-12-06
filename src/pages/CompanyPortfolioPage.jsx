import { useRef, useSyncExternalStore } from "react";
import {
  FaArrowLeft,
  FaClock,
  FaExternalLinkAlt,
  FaGlobe,
  FaLaptopCode,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import { useProfile } from "../context/ProfileContext";
import { useLanguage } from "../context/LanguageContext";
import ProjectImageCarousel from "../components/ProjectImageCarousel";
import ProjectLinks from "../components/ProjectLinks";
import ProjectMediaTabs from "../components/ProjectMediaTabs";
import { getCompanyRoute, getProjectDetailRoute } from "../utils/portfolioData";
import { getProjectVideoUrl, getVideoEmbed } from "../utils/videoEmbed";

const LOCATION_EVENT = "zakie:companylocation";

const subscribeLocation = (callback) => {
  window.addEventListener("popstate", callback);
  window.addEventListener(LOCATION_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(LOCATION_EVENT, callback);
  };
};

const getLocationSnapshot = () => window.location.search;
const getServerLocationSnapshot = () => "";

const updateProjectQuery = (basePath, projectId) => {
  const nextUrl = projectId
    ? `${basePath}?project=${encodeURIComponent(projectId)}`
    : basePath;

  window.history.replaceState(null, "", nextUrl);
  window.dispatchEvent(new Event(LOCATION_EVENT));
};

const CompanyPortfolioPage = ({ slug }) => {
  const { experiences, personalProjects } = useProfile();
  const { lang, setLang, t } = useLanguage();
  const detailRef = useRef(null);

  const search = useSyncExternalStore(
    subscribeLocation,
    getLocationSnapshot,
    getServerLocationSnapshot
  );

  const isPersonal = slug === "personal";
  const company = isPersonal
    ? null
    : experiences.find((item) => item.slug === slug) || experiences[0] || null;

  const basePath = isPersonal ? "/personal" : getCompanyRoute(company);
  const projects = isPersonal ? personalProjects : company?.projects || [];

  const params = new URLSearchParams(search);
  const selectedProjectId = params.get("project");
  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) || null;

  const selectProject = (event, projectId) => {
    event.preventDefault();
    updateProjectQuery(basePath, projectId);
    detailRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  };

  const clearProject = () => {
    updateProjectQuery(basePath, null);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="container-page flex min-h-[4rem] flex-wrap items-center justify-between gap-3 py-2">
          <a
            href="/#portfolio"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-300 dark:hover:text-brand-300"
          >
            <FaArrowLeft aria-hidden="true" />
            {t.portfolio.backToHome}
          </a>

          <div className="flex items-center gap-2">
            <a
              href="/portofolio"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
            >
              <FaExternalLinkAlt aria-hidden="true" size={12} />
              {t.portfolio.viewFullPortfolio}
            </a>
            <button
              type="button"
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              aria-label={t.nav.toggleLanguage}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
            >
              <FaGlobe aria-hidden="true" />
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      <main className="container-page py-10 sm:py-14">
        <nav
          aria-label={t.portfolio.companyFilter}
          className="mb-8 flex gap-2 overflow-x-auto pb-1"
        >
          {experiences.map((item) => {
            const active = !isPersonal && item.slug === company?.slug;
            return (
              <a
                key={item.id}
                href={getCompanyRoute(item)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-sm ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
                }`}
              >
                <img
                  src={item.logo}
                  alt=""
                  width="18"
                  height="18"
                  className="h-4.5 w-4.5 rounded-full bg-white object-contain"
                />
                <span>{item.company}</span>
              </a>
            );
          })}
          <a
            href="/personal"
            aria-current={isPersonal ? "page" : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-sm ${
              isPersonal
                ? "border-brand-600 bg-brand-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
            }`}
          >
            <FaLaptopCode aria-hidden="true" />
            <span>{t.portfolio.personalSection}</span>
          </a>
        </nav>

        {isPersonal ? (
          <section className="card p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-16 w-16 flex-none items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                <FaLaptopCode size={28} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                  {t.portfolio.eyebrow}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                  {t.portfolio.personalSection}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                  {t.portfolio.personalPageDescription}
                </p>
              </div>
            </div>
          </section>
        ) : (
          company && (
            <section className="card p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <img
                  src={company.logo}
                  alt={`Logo ${company.company}`}
                  width="80"
                  height="80"
                  className="h-20 w-20 flex-none rounded-2xl border border-slate-100 bg-slate-50 object-contain p-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                        {company.company}
                      </h1>
                      <p className="mt-1 font-medium text-brand-700 dark:text-brand-400">
                        {company.position}
                      </p>
                    </div>
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
                      >
                        <FaExternalLinkAlt aria-hidden="true" />
                        {t.portfolio.website}
                      </a>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <FaMapMarkerAlt aria-hidden="true" />
                      {company.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FaClock aria-hidden="true" />
                      {company.period}
                    </span>
                    <span>{company.type}</span>
                  </div>
                </div>
              </div>

              {company.description && (
                <p className="mt-5 border-t border-slate-100 pt-5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:text-base">
                  {company.description}
                </p>
              )}

              {company.links?.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t.portfolio.companyLinksLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {company.links.map((link) => (
                      <a
                        key={`${link.label}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-brand-300"
                      >
                        <FaExternalLinkAlt aria-hidden="true" size={12} />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )
        )}

        <div ref={detailRef} className="scroll-mt-24">
          {selectedProject && (
            <section
              aria-labelledby="selected-project-heading"
              className="mt-8 overflow-hidden rounded-2xl border-2 border-brand-500/40 bg-white shadow-soft dark:border-brand-500/30 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 bg-gradient-to-r from-brand-700 to-brand-500 px-6 py-5 text-white">
                <div>
                  <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                    {t.portfolio.selectedProjectBadge}
                  </span>
                  <h2
                    id="selected-project-heading"
                    className="mt-2 text-2xl font-bold"
                  >
                    {selectedProject.name}
                  </h2>
                  <p className="mt-1 text-sm text-brand-100">
                    {selectedProject.role}
                    {company ? ` · ${company.company}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearProject}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm"
                >
                  <FaTimes aria-hidden="true" />
                  {t.portfolio.showAllProjects}
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <ProjectMediaTabs
                  project={selectedProject}
                  variant="featured"
                  className="mb-6"
                />

                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {t.portfolio.descriptionLabel}
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-400">
                    {selectedProject.description}
                  </p>
                </div>

                {selectedProject.technologies?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {t.portfolio.tech}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedProject.technologies.map((tech) => (
                        <span key={tech} className="chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProject.features?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {t.portfolio.features}
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {selectedProject.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1 text-brand-500"
                          >
                            ✓
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6">
                  <ProjectLinks
                    project={selectedProject}
                    hideVideo={Boolean(
                      getVideoEmbed(getProjectVideoUrl(selectedProject))
                    )}
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            {isPersonal
              ? t.portfolio.allPersonalProjects
              : t.portfolio.allCompanyProjects.replace(
                  "{company}",
                  company?.company || ""
                )}
          </h2>

          {projects.length === 0 ? (
            <p className="mt-6 text-slate-500 dark:text-slate-400">
              {t.portfolio.emptyProjects}
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const isSelected = selectedProject?.id === project.id;
                const detailHref = getProjectDetailRoute(project, company);

                return (
                  <article
                    key={project.id}
                    className={`card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg ${
                      isSelected ? "ring-2 ring-brand-500" : ""
                    }`}
                  >
                    <ProjectImageCarousel project={project} variant="card" />
                    <div className="flex flex-1 flex-col p-6">
                      {project.role && (
                        <span className="chip mb-3 self-start">
                          {project.role}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {project.name}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.description}
                      </p>

                      {project.technologies?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-5">
                        <a
                          href={detailHref}
                          onClick={(event) => selectProject(event, project.id)}
                          aria-current={isSelected ? "true" : undefined}
                          className={`inline-flex w-full items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                            isSelected
                              ? "bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-200"
                              : "bg-brand-600 text-white hover:bg-brand-700"
                          }`}
                        >
                          {t.portfolio.viewDetails}
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default CompanyPortfolioPage;
