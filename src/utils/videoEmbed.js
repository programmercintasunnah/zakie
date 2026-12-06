const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
]);

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const DRIVE_HOSTS = new Set(["drive.google.com"]);

const parseUrl = (url) => {
  if (typeof url !== "string" || !url.trim()) return null;

  try {
    return new URL(url.trim());
  } catch {
    return null;
  }
};

const getYouTubeEmbed = (parsed) => {
  if (!YOUTUBE_HOSTS.has(parsed.hostname)) return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  let videoId = "";

  if (parsed.hostname === "youtu.be") {
    videoId = segments[0] || "";
  } else if (segments[0] === "watch") {
    videoId = parsed.searchParams.get("v") || "";
  } else if (["embed", "shorts", "live", "v"].includes(segments[0])) {
    videoId = segments[1] || "";
  }

  if (!YOUTUBE_ID_PATTERN.test(videoId)) return null;

  return {
    provider: "youtube",
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
  };
};

const getDriveEmbed = (parsed) => {
  if (!DRIVE_HOSTS.has(parsed.hostname)) return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  const fileIndex = segments.indexOf("file");
  const idFromPath =
    fileIndex !== -1 && segments[fileIndex + 1] === "d"
      ? segments[fileIndex + 2]
      : "";
  const fileId = idFromPath || parsed.searchParams.get("id") || "";

  if (!fileId) return null;

  return {
    provider: "drive",
    embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
  };
};

export const getProjectVideoUrl = (project) =>
  project?.videoLink || project?.youtubeLink || "";

export const getVideoEmbed = (url) => {
  const parsed = parseUrl(url);
  if (!parsed) return null;

  return getYouTubeEmbed(parsed) || getDriveEmbed(parsed);
};
