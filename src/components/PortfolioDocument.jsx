import { useLanguage } from "../context/LanguageContext";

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

const ProjectLinks = ({ project }) => {
  const links = [
    { label: "GitHub", href: project.github },
    { label: "Demo", href: project.demo },
    { label: "Photos", href: project.photoLink },
    { label: "Video", href: project.youtubeLink },
    { label: "Files", href: project.fileLink },
  ].filter((link) => Boolean(link.href));

  if (links.length === 0) return null;

  return (
    <p className="portfolio-doc-links">
      {links.map((link, index) => (
        <span key={link.label}>
          {index > 0 && <span aria-hidden="true"> · </span>}
          <a href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        </span>
      ))}
    </p>
  );
};

const PortfolioProject = ({ project }) => (
  <article className="portfolio-doc-project print-block">
    <div className="portfolio-doc-project-head">
      <h4>{project.name}</h4>
      {project.role && (
        <span className="portfolio-doc-role">{project.role}</span>
      )}
    </div>
    {project.description && <p>{project.description}</p>}
    <TechList technologies={project.technologies} />
    <ProjectFeatureList project={project} />
    <ProjectLinks project={project} />
  </article>
);

const PortfolioDocument = ({ data, t: tProp }) => {
  const { t: uiT } = useLanguage();
  const t = tProp || uiT;
  const p = t.portfolio;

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
    <article className="portfolio-document">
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

      <section className="portfolio-doc-section print-block">
        <h2>{p.profileSummary}</h2>
        <p>{data.bioHome}</p>
      </section>

      <section className="portfolio-doc-section print-block">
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
        <section className="portfolio-doc-section">
          <h2>{p.workExperience}</h2>
          <div className="portfolio-doc-list">
            {data.experiences.map((company) => (
              <section key={company.id} className="portfolio-doc-company">
                <div className="portfolio-doc-company-head">
                  <div>
                    <h3>{company.company}</h3>
                    <p className="portfolio-doc-position">{company.position}</p>
                  </div>
                  <p className="portfolio-doc-period">{company.period}</p>
                </div>
                <p className="portfolio-doc-meta">
                  {[company.type, company.location].filter(Boolean).join(" · ")}
                </p>
                {company.description && <p>{company.description}</p>}
                <div className="portfolio-doc-projects">
                  {company.projects.map((project) => (
                    <PortfolioProject key={project.id} project={project} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}

      {hasPersonal && (
        <section className="portfolio-doc-section">
          <h2>{p.personalSection}</h2>
          <div className="portfolio-doc-projects">
            {data.personalProjects.map((project) => (
              <PortfolioProject key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}

      {hasEducation && (
        <section className="portfolio-doc-section print-block">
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
        <section className="portfolio-doc-section print-block">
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
    </article>
  );
};

export default PortfolioDocument;
