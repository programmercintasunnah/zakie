import profile from "../data/profile.json";
import contacts from "../data/contacts.json";
import skillsData from "../data/skills.json";
import experiencesData from "../data/experiences.json";
import navigation from "../data/navigation.json";
import projectImagesMap from "virtual:project-images";
import { translations } from "../i18n";
import { calculateExperience, replacePlaceholders } from "./helpers";

const normalizeLang = (lang) => (lang === "en" ? "en" : "id");

const slugifySegment = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getProjectFolderCandidates = (project, company = null) => {
  const companySlug = (company?.slug || "personal").toLowerCase().trim();
  const companyNameSlug = company?.company
    ? slugifySegment(company.company)
    : "";
  const projectId = (project?.id || "").toLowerCase().trim();
  const projectNameSlug = slugifySegment(project?.name || "");
  const customFolder = (project?.imageFolder || "")
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, "");

  const candidates = [];
  const push = (value) => {
    if (value && !candidates.includes(value)) candidates.push(value);
  };

  if (customFolder) {
    if (customFolder.includes("/")) {
      push(customFolder);
    } else {
      push(`${companySlug}/${customFolder}`);
      if (companyNameSlug) push(`${companyNameSlug}/${customFolder}`);
    }
  }

  if (projectId) {
    push(`${companySlug}/${projectId}`);
    if (companyNameSlug) push(`${companyNameSlug}/${projectId}`);
  }

  if (projectNameSlug) {
    push(`${companySlug}/${projectNameSlug}`);
    if (companyNameSlug) push(`${companyNameSlug}/${projectNameSlug}`);
  }

  return candidates;
};

export const getFolderProjectImages = (
  project,
  company = null,
  imageMap = projectImagesMap
) => {
  const candidates = getProjectFolderCandidates(project, company);
  for (const key of candidates) {
    if (Array.isArray(imageMap?.[key]) && imageMap[key].length > 0) {
      return imageMap[key];
    }
  }
  return [];
};

export const normalizeScreenshots = (
  project,
  company = null,
  imageMap = projectImagesMap
) => {
  const list = [];
  const addUnique = (src) => {
    if (src && !list.includes(src)) list.push(src);
  };

  addUnique(project?.screenshot);
  getFolderProjectImages(project, company, imageMap).forEach(addUnique);
  [project?.screenshots, project?.images].forEach((group) => {
    if (Array.isArray(group)) {
      group.forEach(addUnique);
    }
  });
  return list;
};

export const getCompanyRoute = (company) =>
  company?.slug ? `/${company.slug}` : "/personal";

export const getProjectDetailRoute = (project, company = null) => {
  const basePath = getCompanyRoute(company);
  return project?.id
    ? `${basePath}?project=${encodeURIComponent(project.id)}`
    : basePath;
};

const localizeProject = (project, lang, company = null) => {
  const features =
    lang === "en"
      ? project.featuresEn || project.features
      : project.features || project.featuresEn;
  const screenshots = normalizeScreenshots(project, company);

  return {
    ...project,
    screenshot: screenshots[0] || "",
    screenshots,
    description:
      lang === "en"
        ? project.description
        : project.descriptionId || project.description,
    features: features || [],
  };
};

const localizeExperience = (experience, lang) => ({
  ...experience,
  description:
    lang === "en"
      ? experience.description
      : experience.descriptionId || experience.description,
  projects: (experience.projects || []).map((project) =>
    localizeProject(project, lang, experience)
  ),
});

const buildSkillGroups = (skills) =>
  skills.reduce((groups, skill) => {
    const category = skill.category || "Lainnya";
    if (!groups[category]) groups[category] = [];
    groups[category].push(skill);
    return groups;
  }, {});

const getSocialUrl = (id) => {
  const social = (contacts.socialLinks || []).find((item) => item.id === id);
  return social ? social.url : "";
};

export const filterPortfolioData = (data, selectedProjectIds) => {
  if (!selectedProjectIds) return data;

  const selected = new Set(selectedProjectIds);

  return {
    ...data,
    experiences: data.experiences
      .map((company) => ({
        ...company,
        projects: (company.projects || []).filter((project) =>
          selected.has(project.id)
        ),
      }))
      .filter((company) => company.projects.length > 0),
    personalProjects: (data.personalProjects || []).filter((project) =>
      selected.has(project.id)
    ),
  };
};

export const buildPortfolioData = (lang = "id") => {
  const activeLang = normalizeLang(lang);
  const t = translations[activeLang];

  const experience = calculateExperience(profile.startWorkDate);
  const localizedExperience =
    activeLang === "en" ? experience.formatted : experience.formattedId;

  const experiences = (experiencesData.experiences || []).map((item) =>
    localizeExperience(item, activeLang)
  );

  const personalProjects = (experiencesData.personalProjects || []).map(
    (project) => localizeProject(project, activeLang, { slug: "personal" })
  );

  const workProjects = experiences.flatMap((company) =>
    company.projects.map((project) => ({
      ...project,
      source: "work",
      companyId: company.id,
      companyName: company.company,
      companyPosition: company.position,
    }))
  );

  const allProjects = [
    ...workProjects,
    ...personalProjects.map((project) => ({
      ...project,
      source: "personal",
      companyId: null,
      companyName: null,
      companyPosition: null,
    })),
  ];

  const skills = skillsData.skills || [];

  return {
    lang: activeLang,
    t,
    name: profile.name || "",
    nickName: profile.nickName || "",
    jobTitle:
      activeLang === "en"
        ? profile.jobTitle || ""
        : profile.jobTitleId || profile.jobTitle || "",
    bioHome: replacePlaceholders(
      (activeLang === "en"
        ? profile.bioHome
        : profile.bioHomeId || profile.bioHome) || "",
      { experience: localizedExperience }
    ),
    bioAbout: replacePlaceholders(
      (activeLang === "en"
        ? profile.bioAbout
        : profile.bioAboutId || profile.bioAbout) || "",
      { name: profile.name || "" }
    ),
    email: contacts.email || "",
    wa: contacts.whatsapp || "",
    github: contacts.github || "",
    gitlab: contacts.gitlab || "",
    address: contacts.address || "",
    cvLink: profile.cvLink || "",
    images: profile.images || {},
    totalPengalaman: experience,
    personalData: (profile.personalData || []).map((item) => ({
      ...item,
      label: activeLang === "en" ? item.label : item.labelId || item.label,
      value: activeLang === "en" ? item.value : item.valueId || item.value,
    })),
    educationData: (profile.educationData || []).map((item) => ({
      ...item,
      label: activeLang === "en" ? item.label : item.labelId || item.label,
    })),
    certificates: profile.certificates || [],
    skills,
    skillGroups: buildSkillGroups(skills),
    experiences,
    personalProjects,
    allProjects,
    socialLinks: contacts.socialLinks || [],
    links: {
      linkedin: getSocialUrl("linkedin"),
      github: getSocialUrl("github"),
      gitlab: getSocialUrl("gitlab"),
      youtube: getSocialUrl("youtube"),
      portfolio: "https://zakie.vercel.app/portofolio",
    },
    menuItems: (navigation.menuItems || []).map((item) => ({
      ...item,
      label: activeLang === "en" ? item.label : item.labelId || item.label,
    })),
    stats: {
      years: experience.tahun,
      months: experience.bulan,
      companies: experiences.length,
      projects: allProjects.length,
      workProjects: workProjects.length,
      personalProjects: personalProjects.length,
      skills: skills.length,
    },
  };
};
