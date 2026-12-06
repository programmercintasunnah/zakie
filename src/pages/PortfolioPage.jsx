import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { FaArrowLeft, FaGlobe } from "react-icons/fa";
import { useProfile } from "../context/ProfileContext";
import { useLanguage } from "../context/LanguageContext";
import SectionHeading from "../components/SectionHeading";
import PortfolioDocument from "../components/PortfolioDocument";
import PortfolioDownloadButtons from "../components/PortfolioDownloadButtons";
import { filterPortfolioData } from "../utils/portfolioData";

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

  if (!params.has("projects")) return { projects: null };

  const raw = params.get("projects") || "";
  return {
    projects: raw
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  };
};

const updateFilters = (selectedProjectIds) => {
  const params = new URLSearchParams();

  if (selectedProjectIds !== null) {
    params.set("projects", selectedProjectIds.join(","));
  }

  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`
  );
  window.dispatchEvent(new Event(LOCATION_EVENT));
};

const CompanyFilter = ({
  company,
  selectedSet,
  onToggleCompany,
  onToggleProject,
  t,
}) => {
  const projectIds = company.projects.map((project) => project.id);
  const selectedCount = projectIds.filter((id) => selectedSet.has(id)).length;
  const allSelected =
    projectIds.length > 0 && selectedCount === projectIds.length;
  const isIndeterminate = selectedCount > 0 && !allSelected;
  const checkboxRef = useRef(null);

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
      <legend className="sr-only">{company.company}</legend>
      <label className="flex cursor-pointer items-center gap-3">
        <input
          ref={checkboxRef}
          type="checkbox"
          checked={allSelected}
          onChange={() => onToggleCompany(company)}
          aria-label={t.portfolio.selectCompanyProjects.replace(
            "{company}",
            company.company
          )}
          className="h-4 w-4 shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <img
          src={company.logo}
          alt=""
          width="24"
          height="24"
          loading="lazy"
          className="h-6 w-6 flex-none rounded-full bg-white object-contain"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
            {company.company}
          </span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
            {company.position}
          </span>
        </span>
        <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {selectedCount}/{projectIds.length}
        </span>
      </label>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {company.projects.map((project) => (
          <label
            key={project.id}
            className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1 text-sm text-slate-700 transition hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
          >
            <input
              type="checkbox"
              checked={selectedSet.has(project.id)}
              onChange={() => onToggleProject(project.id)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
            <span className="min-w-0">{project.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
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

  const allProjectIds = useMemo(
    () => profile.allProjects.map((project) => project.id),
    [profile.allProjects]
  );

  const selectedProjectIds = useMemo(() => {
    if (rawFilters.projects === null) return null;

    const validIds = new Set(allProjectIds);
    return rawFilters.projects.filter(
      (id, index, list) => validIds.has(id) && list.indexOf(id) === index
    );
  }, [allProjectIds, rawFilters.projects]);

  const selectedSet = useMemo(
    () =>
      selectedProjectIds ? new Set(selectedProjectIds) : new Set(allProjectIds),
    [allProjectIds, selectedProjectIds]
  );

  const selectedCount = selectedProjectIds
    ? selectedProjectIds.length
    : allProjectIds.length;
  const totalCount = allProjectIds.length;

  const filteredData = useMemo(
    () => filterPortfolioData(profile, selectedProjectIds),
    [profile, selectedProjectIds]
  );

  const commitSelection = (nextIds) => {
    const nextSet = new Set(nextIds);
    const ordered = allProjectIds.filter((id) => nextSet.has(id));

    updateFilters(ordered.length === allProjectIds.length ? null : ordered);
  };

  const toggleProject = (projectId) => {
    const next = new Set(selectedProjectIds ?? allProjectIds);

    if (next.has(projectId)) {
      next.delete(projectId);
    } else {
      next.add(projectId);
    }

    commitSelection([...next]);
  };

  const toggleProjects = (projectIds) => {
    const next = new Set(selectedProjectIds ?? allProjectIds);
    const allSelected = projectIds.every((id) => next.has(id));

    projectIds.forEach((id) => {
      if (allSelected) {
        next.delete(id);
      } else {
        next.add(id);
      }
    });

    commitSelection([...next]);
  };

  const personalProjectIds = useMemo(
    () => profile.personalProjects.map((project) => project.id),
    [profile.personalProjects]
  );

  const personalSelectedCount = personalProjectIds.filter((id) =>
    selectedSet.has(id)
  ).length;
  const personalAllSelected =
    personalProjectIds.length > 0 &&
    personalSelectedCount === personalProjectIds.length;
  const personalIndeterminate =
    personalSelectedCount > 0 && !personalAllSelected;
  const personalCheckboxRef = useRef(null);

  useEffect(() => {
    if (personalCheckboxRef.current) {
      personalCheckboxRef.current.indeterminate = personalIndeterminate;
    }
  }, [personalIndeterminate]);

  const countTemplate =
    totalCount === 1
      ? t.portfolio.selectedProjectCountOne
      : t.portfolio.selectedProjectCount;
  const selectedCountText = countTemplate
    .replace("{selected}", String(selectedCount))
    .replace("{total}", String(totalCount));

  const navItems = useMemo(() => {
    const p = t.portfolio;
    return [
      { id: "summary", label: p.profileSummary },
      { id: "skills", label: p.keySkills },
      ...(filteredData.experiences.length > 0
        ? [{ id: "work", label: p.workExperience }]
        : []),
      ...filteredData.experiences.map((company) => ({
        id: `company-${company.id}`,
        label: company.company,
      })),
      ...(filteredData.personalProjects.length > 0
        ? [{ id: "personal", label: p.personalSection }]
        : []),
      ...(profile.educationData.length > 0
        ? [{ id: "education", label: p.education }]
        : []),
      ...(profile.certificates.length > 0
        ? [{ id: "certifications", label: p.certifications }]
        : []),
    ].map((item) => ({ ...item, href: `portfolio-${item.id}` }));
  }, [
    filteredData.experiences,
    filteredData.personalProjects.length,
    profile.certificates.length,
    profile.educationData.length,
    t.portfolio,
  ]);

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
      </header>

      <main className="container-page py-12 sm:py-16">
        <SectionHeading
          eyebrow={t.portfolio.portfolioPageEyebrow}
          title={t.portfolio.portfolioPageTitle}
          description={t.portfolio.portfolioPageDescription}
        />

        <div className="no-print mt-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.portfolio.projectSelectionTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {t.portfolio.projectSelectionDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateFilters(null)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
              >
                {t.portfolio.selectAllProjects}
              </button>
              <button
                type="button"
                onClick={() => updateFilters([])}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
              >
                {t.portfolio.clearSelection}
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label={t.portfolio.filtersLabel}
            className="mt-4 grid items-start gap-3 lg:grid-cols-2"
          >
            {profile.experiences.map((company) => (
              <CompanyFilter
                key={company.id}
                company={company}
                selectedSet={selectedSet}
                onToggleCompany={(item) =>
                  toggleProjects(item.projects.map((project) => project.id))
                }
                onToggleProject={toggleProject}
                t={t}
              />
            ))}

            {personalProjectIds.length > 0 && (
              <fieldset className="min-w-0 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <legend className="sr-only">
                  {t.portfolio.personalSection}
                </legend>
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    ref={personalCheckboxRef}
                    type="checkbox"
                    checked={personalAllSelected}
                    onChange={() => toggleProjects(personalProjectIds)}
                    aria-label={t.portfolio.selectPersonalProjects}
                    className="h-4 w-4 shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  />
                  <span className="min-w-0 flex-1 text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t.portfolio.personalSection}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {personalSelectedCount}/{personalProjectIds.length}
                  </span>
                </label>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {profile.personalProjects.map((project) => (
                    <label
                      key={project.id}
                      className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1 text-sm text-slate-700 transition hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSet.has(project.id)}
                        onChange={() => toggleProject(project.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      />
                      <span className="min-w-0">{project.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
            <p
              aria-live="polite"
              className="text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              {selectedCountText}
            </p>
            <PortfolioDownloadButtons
              variant="filtered"
              selectedProjectIds={selectedProjectIds}
              selectedCount={selectedCount}
              disabled={selectedCount === 0}
            />
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-10">
          {selectedCount === 0 ? (
            <p className="py-10 text-center text-slate-500 dark:text-slate-400">
              {t.portfolio.noResults}
            </p>
          ) : (
            <>
              <nav
                aria-label={t.portfolio.portfolioNavLabel}
                className="no-print mb-8 flex gap-2 overflow-x-auto border-b border-slate-200 pb-3 dark:border-slate-800"
              >
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.href}`}
                    className="inline-flex shrink-0 items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="mx-auto max-w-4xl">
                <PortfolioDocument
                  data={filteredData}
                  interactive
                  idPrefix="portfolio"
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default PortfolioPage;
