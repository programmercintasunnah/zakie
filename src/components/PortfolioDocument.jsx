import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import {
  getCompanyRoute,
  getProjectDetailRoute,
} from "../utils/portfolioData";

const PORTFOLIO_ORIGIN = "https://zakie.vercel.app";

const buildDocHref = (routePath, interactive) =>
  interactive ? routePath : `${PORTFOLIO_ORIGIN}${routePath}`;

const ProjectFeatureList = ({ project, limit = 4 }) => {
  const features = (project.features || []).slice(0, limit);

  if (features.length === 0) return null;

  return (
    <ul className="portfolio-doc-features">
      {features.map((feature) => (
        <li key={feature}>
          <span aria-hidden="true">•</span>
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
};

const TechList = ({ technologies = [] }) => {
  if (technologies.length === 0) return null;

  return (
    <p className="portfolio-doc-tech">
      <span className="portfolio-doc-tech-label">Tech:</span>{" "}
      {technologies.join(" · ")}
    </p>
  );
};

const ProjectRouteLink = ({ path, interactive, label = "Klik di sini" }) => {
  if (!path) return null;

  return (
    <p className="portfolio-doc-links">
      <a
        href={buildDocHref(path, interactive)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    </p>
  );
};

const PortfolioProject = ({
  project,
  company = null,
  interactive = false,
  linkLabel,
}) => {
  const projectPath = getProjectDetailRoute(project, company);

  return (
    <article className="portfolio-doc-project print-block">
      <div className="portfolio-doc-project-head">
        <h4>{project.name}</h4>
        {project.role && (
          <span className="portfolio-doc-role">{project.role}</span>
        )}
      </div>
      {project.description && <p>{project.description}</p>}
      <ProjectRouteLink
        path={projectPath}
        interactive={interactive}
        label={linkLabel}
      />
      <TechList technologies={project.technologies} />
      <ProjectFeatureList project={project} />
    </article>
  );
};

const CollapseButton = ({ expanded, controls, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-expanded={expanded}
    aria-controls={controls}
    aria-label={label}
    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:bg-slate-800"
  >
    <FaChevronDown
      aria-hidden="true"
      className={`transition-transform ${expanded ? "rotate-180" : ""}`}
    />
  </button>
);

const PortfolioDocument = ({
  data,
  t: tProp,
  interactive = false,
  idPrefix = "",
}) => {
  const { t: uiT } = useLanguage();
  const t = tProp || uiT;
  const p = t.portfolio;
  const [collapsedCompanies, setCollapsedCompanies] = useState({});
  const [personalCollapsed, setPersonalCollapsed] = useState(false);
  const idBase = interactive ? idPrefix || "portfolio" : null;
  const sectionId = (suffix) => (idBase ? `${idBase}-${suffix}` : undefined);
  const sectionClass = interactive
    ? "portfolio-doc-section scroll-mt-28"
    : "portfolio-doc-section";

  const toggleCompany = (companyId) => {
    setCollapsedCompanies((current) => ({
      ...current,
      [companyId]: !current[companyId],
    }));
  };

  const contactItems = [
    {
      label: data.email,
      href: data.email ? `mailto:${data.email}` : "",
    },
    {
      label: data.wa,
      href: data.wa ? `https://wa.me/${data.wa.replace(/\D/g, "")}` : "",
    },
    { label: data.address, href: "" },
    {
      label: data.github ? `github.com/${data.github}` : "",
      href: data.github ? `https://github.com/${data.github}` : "",
    },
    {
      label: data.links?.linkedin?.replace(/^https?:\/\//, ""),
      href: data.links?.linkedin,
    },
    {
      label: data.links?.portfolio?.replace(/^https?:\/\//, ""),
      href: data.links?.portfolio,
    },
  ].filter((item) => item.label);

  const hasExperience = data.experiences.length > 0;
  const hasPersonal = data.personalProjects.length > 0;
  const hasEducation = data.educationData.length > 0;
  const hasCertificates = data.certificates.length > 0;

  return (
    <article
      className={`portfolio-document ${
        interactive ? "portfolio-document--screen" : ""
      }`}
    >
      <header className="portfolio-doc-header print-block">
        <div className="portfolio-doc-identity">
          <h1>{data.name}</h1>
          <p className="portfolio-doc-title">{data.jobTitle}</p>
        </div>
        <ul className="portfolio-doc-contact">
          {contactItems.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              ) : (
                item.label
              )}
            </li>
          ))}
        </ul>
      </header>

      <section
        id={sectionId("summary")}
        className={`${sectionClass} print-block`}
      >
        <h2>{p.profileSummary}</h2>
        <p>{data.bioHome}</p>
      </section>

      <section
        id={sectionId("skills")}
        className={`${sectionClass} print-block`}
      >
        <h2>{p.keySkills}</h2>
        <div className="portfolio-doc-skills">
          {Object.entries(data.skillGroups).map(([category, items]) => (
            <p key={category}>
              <strong>{category}:</strong>{" "}
              {items.map((skill) => skill.name).join(" · ")}
            </p>
          ))}
        </div>
      </section>

      {hasExperience && (
        <section id={sectionId("work")} className={sectionClass}>
          <h2>{p.workExperience}</h2>
          <div className="portfolio-doc-list">
            {data.experiences.map((company) => {
              const collapsed = Boolean(collapsedCompanies[company.id]);
              const bodyId = sectionId(`company-${company.id}-body`);

              return (
                <section
                  key={company.id}
                  id={sectionId(`company-${company.id}`)}
                  className="portfolio-doc-company scroll-mt-28"
                >
                  <div className="portfolio-doc-company-head">
                    <div>
                      <h3>{company.company}</h3>
                      <p className="portfolio-doc-position">
                        {company.position}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="portfolio-doc-period">{company.period}</p>
                      {interactive && (
                        <CollapseButton
                          expanded={!collapsed}
                          controls={bodyId}
                          label={`${
                            collapsed ? p.expandSection : p.collapseSection
                          } ${company.company}`}
                          onClick={() => toggleCompany(company.id)}
                        />
                      )}
                    </div>
                  </div>
                  <div id={bodyId} hidden={collapsed}>
                    <p className="portfolio-doc-meta">
                      {[company.type, company.location]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {company.description && <p>{company.description}</p>}
                    <ProjectRouteLink
                      path={getCompanyRoute(company)}
                      interactive={interactive}
                      label={p.clickHere}
                    />
                    <div className="portfolio-doc-projects">
                      {company.projects.map((project) => (
                        <PortfolioProject
                          key={project.id}
                          project={project}
                          company={company}
                          interactive={interactive}
                          linkLabel={p.clickHere}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      )}

      {hasPersonal && (
        <section id={sectionId("personal")} className={sectionClass}>
          <h2
            className={
              interactive
                ? "flex items-center justify-between gap-2"
                : undefined
            }
          >
            {p.personalSection}
            {interactive && (
              <CollapseButton
                expanded={!personalCollapsed}
                controls={sectionId("personal-body")}
                label={`${
                  personalCollapsed ? p.expandSection : p.collapseSection
                } ${p.personalSection}`}
                onClick={() => setPersonalCollapsed((current) => !current)}
              />
            )}
          </h2>
          <div id={sectionId("personal-body")} hidden={personalCollapsed}>
            <ProjectRouteLink
              path="/personal"
              interactive={interactive}
              label={p.clickHere}
            />
            <div className="portfolio-doc-projects">
              {data.personalProjects.map((project) => (
                <PortfolioProject
                  key={project.id}
                  project={project}
                  interactive={interactive}
                  linkLabel={p.clickHere}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {hasEducation && (
        <section
          id={sectionId("education")}
          className={`${sectionClass} print-block`}
        >
          <h2>{p.education}</h2>
          <ul className="portfolio-doc-timeline">
            {data.educationData.map((item) => (
              <li key={`${item.label}-${item.period}`}>
                <span>{item.value}</span>
                <span>{item.period}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasCertificates && (
        <section
          id={sectionId("certifications")}
          className={`${sectionClass} print-block`}
        >
          <h2>{p.certifications}</h2>
          <ul className="portfolio-doc-certificates">
            {data.certificates.map((certificate) => (
              <li key={certificate.id}>
                <span>{certificate.title}</span>
                <span>
                  {certificate.issuer} · {certificate.date}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="portfolio-doc-footer print-block">
        <span>{data.name}</span>
        <a
          href={PORTFOLIO_ORIGIN}
          target="_blank"
          rel="noopener noreferrer"
        >
          {PORTFOLIO_ORIGIN}
        </a>
      </footer>
    </article>
  );
};

export default PortfolioDocument;
