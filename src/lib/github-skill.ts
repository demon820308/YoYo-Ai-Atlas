export interface ParsedGithubUrl {
  owner: string;
  repo: string;
  branch?: string;
  subpath?: string;
}

export interface GithubSkillMeta {
  name: string;
  description: string;
  install_cmd: string;
  version: string;
  tags: string[];
  readme_snippet: string;
  fetched: boolean;
}

export function parseGithubUrl(rawUrl: string): ParsedGithubUrl | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.hostname.toLowerCase() !== "github.com") return null;

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");
  if (!owner || !repo) return null;

  if ((parts[2] === "tree" || parts[2] === "blob") && parts.length >= 4) {
    const branch = parts[3];
    const subpath = parts.slice(4).join("/").replace(/\/SKILL\.md$/i, "");
    return { owner, repo, branch, subpath: subpath || undefined };
  }

  return { owner, repo };
}

export function normalizeRepoKey(rawUrl: string): string {
  const parsed = parseGithubUrl(rawUrl);
  if (parsed) {
    const base = `${parsed.owner}/${parsed.repo}`;
    return (parsed.subpath ? `${base}/${parsed.subpath}` : base).toLowerCase();
  }
  return rawUrl.trim().replace(/\/+$/, "").replace(/\.git$/i, "").toLowerCase();
}

export function parseSkillFrontmatter(md: string): {
  name?: string;
  description?: string;
  body: string;
} {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { body: md.trim() };

  const yaml = match[1];
  const body = match[2].trim();
  const pick = (key: string): string | undefined => {
    const m = yaml.match(new RegExp(`^${key}\\s*:\\s*(.+)$`, "m"));
    if (!m) return undefined;
    return m[1].trim().replace(/^['"]|['"]$/g, "");
  };

  return {
    name: pick("name"),
    description: pick("description"),
    body,
  };
}

function summarizeMarkdown(md: string, maxLen = 500): string {
  const cleaned = md
    .replace(/^#+\s*/gm, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!cleaned) return "";
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen).trim()}…` : cleaned;
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "yoyo-ai-atlas" },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

async function fetchGithubRepoInfo(owner: string, repo: string, initialBranch?: string) {
  let branch = initialBranch || "main";
  let description = "";
  let topics: string[] = [];
  let fetched = false;

  // Fetch GitHub repo metadata (safe: hardcoded api.github.com host)
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "yoyo-ai-atlas",
      },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        description?: string | null;
        topics?: string[];
        default_branch?: string;
      };
      fetched = true;
      if (!initialBranch && data.default_branch) branch = data.default_branch;
      if (data.description) description = data.description.trim();
      if (Array.isArray(data.topics)) topics = data.topics.map(String).filter(Boolean);
    }
  } catch {
    // Fallback to raw files / URL-derived defaults
  }

  return { branch, description, topics, fetched };
}

export async function fetchGithubSkillMeta(repoUrl: string): Promise<GithubSkillMeta> {
  const parsed = parseGithubUrl(repoUrl);
  if (!parsed) {
    return {
      name: repoUrl.split("/").filter(Boolean).pop()?.replace(/\.git$/i, "") || "untitled-skill",
      description: "暂无简介",
      install_cmd: `git clone ${repoUrl}`,
      version: "v1.0.0",
      tags: [],
      readme_snippet: "请参考仓库 README 安装与使用。",
      fetched: false,
    };
  }

  const { owner, repo, subpath } = parsed;
  const subName = subpath ? subpath.split("/").filter(Boolean).pop() : undefined;
  const info = await fetchGithubRepoInfo(owner, repo, parsed.branch);
  let { branch, fetched } = info;
  const repoDesc = info.description;
  const topics = info.topics;

  // Try SKILL.md first (raw.githubusercontent.com does not count against API rate limit)
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}`;
  const skillMdPath = subpath ? `${subpath}/SKILL.md` : "SKILL.md";
  const readmePath = subpath ? `${subpath}/README.md` : "README.md";

  let skillMd = await fetchText(`${rawBase}/${skillMdPath}`);
  if (!skillMd && !parsed.branch && branch === "main") {
    const fromMaster = await fetchText(
      `https://raw.githubusercontent.com/${owner}/${repo}/master/${skillMdPath}`
    );
    if (fromMaster) {
      skillMd = fromMaster;
      branch = "master";
    }
  }

  let fmName: string | undefined;
  let fmDesc: string | undefined;
  let snippet = "";

  if (skillMd) {
    fetched = true;
    const fm = parseSkillFrontmatter(skillMd);
    fmName = fm.name;
    fmDesc = fm.description;
    snippet = summarizeMarkdown(fm.body);
  } else {
    const readmeMd =
      (await fetchText(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${readmePath}`)) ||
      (subpath
        ? await fetchText(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`)
        : null);
    if (readmeMd) {
      fetched = true;
      snippet = summarizeMarkdown(readmeMd);
    }
  }

  const name = fmName || subName || repo;
  const install_cmd = subName
    ? `npx skills add ${owner}/${repo} --skill ${name}`
    : `npx skills add ${owner}/${repo}`;

  return {
    name,
    description: fmDesc || repoDesc || "暂无简介",
    install_cmd,
    version: "v1.0.0",
    tags: topics,
    readme_snippet: snippet || "请参考 GitHub 仓库 README 安装与使用。",
    fetched,
  };
}

export async function fetchGithubNodeMeta(repoUrl: string): Promise<GithubSkillMeta> {
  const parsed = parseGithubUrl(repoUrl);
  if (!parsed) {
    return {
      name: repoUrl.split("/").filter(Boolean).pop()?.replace(/\.git$/i, "") || "untitled-node",
      description: "暂无简介",
      install_cmd: `git clone ${repoUrl}`,
      version: "v1.0.0",
      tags: [],
      readme_snippet: "请参考仓库 README 安装与使用。",
      fetched: false,
    };
  }

  const { owner, repo, subpath } = parsed;
  const info = await fetchGithubRepoInfo(owner, repo, parsed.branch);
  let { branch, fetched } = info;

  const readmePath = subpath ? `${subpath}/README.md` : "README.md";
  let readmeMd = await fetchText(
    `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${readmePath}`
  );
  if (!readmeMd && !parsed.branch && branch === "main") {
    const fromMaster = await fetchText(
      `https://raw.githubusercontent.com/${owner}/${repo}/master/${readmePath}`
    );
    if (fromMaster) {
      readmeMd = fromMaster;
      branch = "master";
    }
  }
  if (!readmeMd && subpath) {
    readmeMd = await fetchText(
      `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`
    );
  }

  let snippet = "";
  if (readmeMd) {
    fetched = true;
    snippet = summarizeMarkdown(readmeMd);
  }

  return {
    name: repo,
    description: info.description || "暂无简介",
    install_cmd: `git clone https://github.com/${owner}/${repo}.git`,
    version: "v1.0.0",
    tags: info.topics,
    readme_snippet: snippet || "请参考 GitHub 仓库 README 安装与使用。",
    fetched,
  };
}
