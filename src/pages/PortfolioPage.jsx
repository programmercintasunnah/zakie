import { useMemo, useSyncExternalStore } from "react";
import { FaArrowLeft, FaGlobe } from "react-icons/fa";
import { useProfile } from "../context/ProfileContext";
import { useLanguage } from "../context/LanguageContext";
import SectionHeading from "../components/SectionHeading";
import PortfolioDocument from "../components/PortfolioDocument";
import PortfolioDownloadButtons from "../components/PortfolioDownloadButtons";

const ALL = "all";
const LOCATION_EVENT = "zakie:portfoliolocation";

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

const parseFilters = (search = "") => {
  const params = new URLSearchParams(search);
  return {
    source: params.get("source") || ALL,
    project: params.get("project") || ALL,
  };
};

const updateFilters = (next) => {
  const params = new URLSearchParams();
  if (next.source && next.source !== ALL) params.set("source", next.source);
  if (next.project && next.project !== ALL) params.set("project", next.project);

  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`
  );
  window.dispatchEvent(new Event(LOCATION_EVENT));
};

const PortfolioPage = () => {
  const profile = useProfile();
  const { lang, setLang, t } = useLanguage();
  const locationSearch = useSyncExternalStore(
    subscribeLocation,
    getLocationSnapshot,
    getServerLocationSnapshot
  );
  const rawFilters = useMemo(
    () => parseFilters(locationSearch),
    [locationSearch]
  );

  const companyIds = useMemo(
    () => profile.experiences.map((company) => `company-${company.id}`),
    [profile.experiences]
  );

  const filters = useMemo(() => {
    const sourceIsValid =
      rawFilters.source === ALL ||
      rawFilters.source === "personal" ||
      companyIds.includes(rawFilters.source);
    const source = sourceIsValid ? rawFilters.source : ALL;

    let sourceProjects;
    if (source === "personal") {
      sourceProjects = profile.personalProjects;
    } else if (source.startsWith("company-")) {
      const companyId = Number(source.replace("company-", ""));
      sourceProjects =
        profile.experiences.find((company) => company.id === companyId)
          ?.projects || [];
    } else {
      sourceProjects = profile.allProjects;
    }

    const project =
      rawFilters.project === ALL ||
      sourceProjects.some((item) => item.id === rawFilters.project)
        ? rawFilters.project
        : ALL;

    return { source, project };
  }, [
    companyIds,
    profile.allProjects,
    profile.experiences,
    profile.personalProjects,
    rawFilters,
  ]);

  const sourceOptions = useMemo(
    () => [
      { value: ALL, label: t.portfolio.sourceAll },
      ...profile.experiences.map((company) => ({
        value: `company-${company.id}`,
        label: company.company,
      })),
      { value: "personal", label: t.portfolio.sourcePersonal },
    ],
    [profile.experiences, t.portfolio.sourceAll, t.portfolio.sourcePersonal]
  );

  const projectOptions = useMemo(() => {
    if (filters.source === "personal") {
      return profile.personalProjects;
    }

    if (filters.source.startsWith("company-")) {
      const companyId = Number(filters.source.replace("company-", ""));
      const company = profile.experiences.find((item) => item.id === companyId);
      return company ? company.projects : [];
    }

    return profile.allProjects;
  }, [
    filters.source,
    profile.allProjects,
    profile.experiences,
    profile.personalProjects,
  ]);

  const filteredExperiences = useMemo(() => {
    if (filters.source === "personal") return [];

    let list = profile.experiences;

    if (filters.source.startsWith("company-")) {
      const companyId = Number(filters.source.replace("company-", ""));
      list = list.filter((company) => company.id === companyId);
    }

    if (filters.project !== ALL) {
      list = list
        .map((company) => ({
          ...company,
          projects: company.projects.filter(
            (project) => project.id === filters.project
          ),
        }))
        .filter((company) => company.projects.length > 0);
    }

    return list;
  }, [filters.project, filters.source, profile.experiences]);

  const filteredPersonal = useMemo(() => {
    if (filters.source.startsWith("company-")) return [];

    const list = profile.personalProjects;
    if (filters.project === ALL) return list;

    return list.filter((project) => project.id === filters.project);
  }, [filters.project, filters.source, profile.personalProjects]);

  const resultCount =
    filteredExperiences.reduce(
      (total, company) => total + company.projects.length,
      0
    ) + filteredPersonal.length;

  const filteredData = useMemo(
    () => ({
      ...profile,
      experiences: filteredExperiences,
      personalProjects: filteredPersonal,
    }),
    [filteredExperiences, filteredPersonal, profile]
  );

  const handleSourceChange = (event) => {
    updateFilters({ source: event.target.value, project: ALL });
  };

  const handleProjectChange = (event) => {
    const projectId = event.target.value;

    if (projectId === ALL) {
      updateFilters({ source: filters.source, project: ALL });
      return;
    }

    const project = profile.allProjects.find((item) => item.id === projectId);
    const nextSource =
      project?.source === "personal"
        ? "personal"
        : project?.companyId
          ? `company-${project.companyId}`
          : filters.source;

    updateFilters({ source: nextSource, project: projectId });
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="container-page flex min-h-[4rem] flex-wrap items-center justify-between gap-3 py-2">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-300 dark:hover:text-brand-300"
          >
            <FaArrowLeft aria-hidden="true" />
            {t.portfolio.backToHome}
          </a>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              aria-label={t.nav.toggleLanguage}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
            >
              <FaGlobe aria-hidden="true" />
              {lang.toUpperCase()}
            </button>
            <PortfolioDownloadButtons />
          </div>
        </div>
      </header>

      <main className="container-page py-12 sm:py-16">
        <SectionHeading
          eyebrow={t.portfolio.portfolioPageEyebrow}
          title={t.portfolio.portfolioPageTitle}
          description={t.portfolio.portfolioPageDescription}
        />

        <div className="no-print mt-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
            role="group"
            aria-label={t.portfolio.filtersLabel}
          >
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t.portfolio.sourceFilter}
              <select
                value={filters.source}
                onChange={handleSourceChange}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {sourceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t.portfolio.projectFilter}
              <select
                value={filters.project}
                onChange={handleProjectChange}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value={ALL}>{t.portfolio.allProjects}</option>
                {projectOptions.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col justify-end gap-2">
              <button
                type="button"
                onClick={() => updateFilters({ source: ALL, project: ALL })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
              >
                {t.portfolio.clearFilters}
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            {t.portfolio.resultCount.replace("{count}", String(resultCount))}
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-10">
          {resultCount === 0 ? (
            <p className="py-10 text-center text-slate-500 dark:text-slate-400">
              {t.portfolio.noResults}
            </p>
          ) : (
            <PortfolioDocument data={filteredData} />
          )}
        </div>
      </main>
    </div>
  );
};

export default PortfolioPage;
