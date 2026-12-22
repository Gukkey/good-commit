import { GITMOJIS } from '../constants/gitmojis';

/**
 * Resolves a gitmoji code or emoji into the requested format ('code' | 'emoji')
 */
export function resolveGitmoji(gitmojiStr, format = 'emoji') {
  if (!gitmojiStr) return '';
  const item = GITMOJIS.find(
    (g) => g.code === gitmojiStr || g.emoji === gitmojiStr || g.name === gitmojiStr
  );
  if (!item) return gitmojiStr;
  return format === 'code' ? item.code : item.emoji;
}

/**
 * Formats conventional commit parts into standard string and git commands
 */
export function formatCommit({
  type = 'feat',
  scope = '',
  isBreaking = false,
  description = '',
  body = '',
  breakingDescription = '',
  issues = [],
  customFooters = [],
  coAuthors = [],
  useGitmoji = false,
  gitmoji = '',
  gitmojiFormat = 'emoji', // 'emoji' | 'code'
  gitmojiPosition = 'after-type', // 'after-type' | 'before-type'
}) {
  const cleanScope = scope.trim();
  const cleanDesc = description.trim();
  const resolvedEmoji = useGitmoji && gitmoji ? resolveGitmoji(gitmoji, gitmojiFormat) : '';

  // Core header part: <type>(<scope>)!
  let corePrefix = type;
  if (cleanScope) {
    corePrefix += `(${cleanScope})`;
  }
  if (isBreaking) {
    corePrefix += '!';
  }

  // Construct complete header with gitmoji
  let header = '';
  if (resolvedEmoji) {
    if (gitmojiPosition === 'before-type') {
      header = `${resolvedEmoji} ${corePrefix}: ${cleanDesc}`.trim();
    } else {
      header = `${corePrefix}: ${resolvedEmoji} ${cleanDesc}`.trim();
    }
  } else {
    header = `${corePrefix}: ${cleanDesc}`.trim();
  }

  // Footers list
  const footers = [];

  // Breaking Change footer
  if (isBreaking && breakingDescription.trim()) {
    footers.push(`BREAKING CHANGE: ${breakingDescription.trim()}`);
  }

  // Issues / Closes / Fixes footers
  issues.forEach((item) => {
    if (item.action && item.reference && item.reference.trim()) {
      const ref = item.reference.trim();
      footers.push(`${item.action} ${ref.startsWith('#') || ref.includes('/') ? ref : '#' + ref}`);
    }
  });

  // Co-authors
  coAuthors.forEach((author) => {
    if (author.name && author.email) {
      footers.push(`Co-authored-by: ${author.name.trim()} <${author.email.trim()}>`);
    }
  });

  // Custom footers (Git trailers)
  customFooters.forEach((footer) => {
    if (footer.token && footer.token.trim() && footer.value && footer.value.trim()) {
      const token = footer.token.trim().replace(/\s+/g, '-');
      footers.push(`${token}: ${footer.value.trim()}`);
    }
  });

  // Full conventional commit message
  const parts = [header];

  const cleanBody = body.trim();
  if (cleanBody) {
    parts.push(cleanBody);
  }

  if (footers.length > 0) {
    parts.push(footers.join('\n'));
  }

  const fullMessage = parts.join('\n\n');

  return {
    header,
    corePrefix,
    resolvedEmoji,
    body: cleanBody,
    footers,
    fullMessage,
  };
}

/**
 * UTF-8 -> base64 that works in the browser (no Buffer available).
 */
function toBase64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

/**
 * Quote a single argument for the given shell so that every character
 * (quotes, apostrophes, backslashes, $, backticks, !, newlines, emojis)
 * is preserved verbatim.
 *
 * - bash/zsh/Git Bash: single quotes, with embedded ' escaped as '\\''.
 * - powershell: PowerShell single quotes with '' for embedded '. Only used
 *   for the bash-style -m fallback; PowerShell itself prefers the here-string
 *   form produced by generateCommitCommand().
 */
export function quoteShellArg(value, shell = 'bash') {
  if (shell === 'powershell') {
    return `'${String(value).replace(/'/g, "''")}'`;
  }
  return `'${String(value).replace(/'/g, "'\\''")}'`;
}

/**
 * Build a PowerShell here-string command that pipes the full message to
 * `git commit -F -`. The here-string is literal, so no character needs
 * escaping. Falls back to a base64 stdin form when the message contains a
 * line that would prematurely close the here-string ('@ at column 0).
 */
function buildPowerShellCommand(text) {
  const hasHereStringTerminator = /(^|\n)'@(\r?\n|$)/.test(text);
  if (hasHereStringTerminator) {
    const b64 = toBase64Utf8(text);
    return `$OutputEncoding = [Text.UTF8Encoding]::new(); [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64}')) | git commit -F -`;
  }
  const body = text.endsWith('\n') ? text : `${text}\n`;
  return `$OutputEncoding = [Text.UTF8Encoding]::new(); @'\n${body}'@ | git commit -F -`;
}

/**
 * Build a runnable `git commit` command for the given message text.
 *
 * shell: 'bash' | 'powershell'
 * - bash: multiple -m flags, each paragraph single-quoted (POSIX-safe).
 * - powershell: literal here-string piped to git commit -F - (safe for
 *   every character in Windows PowerShell 5.1 and PowerShell 7).
 */
export function generateCommitCommand(text, options = {}) {
  const shell = (options && options.shell) || 'bash';
  const value = text == null ? '' : String(text);

  if (shell === 'powershell') {
    return buildPowerShellCommand(value);
  }

  const paragraphs = value.split(/\n\n+/).filter(Boolean);
  if (paragraphs.length === 0) {
    return `git commit -m ${quoteShellArg(value, 'bash')}`;
  }
  const flags = paragraphs.map((p) => `-m ${quoteShellArg(p, 'bash')}`);
  return `git commit ${flags.join(' ')}`;
}

/**
 * Generate git CLI commands in different styles
 */
export function generateGitCommand(commitData, style = 'multiple-m', shell = 'bash') {
  const { header, body, footers, fullMessage } = formatCommit(commitData);

  if (shell === 'powershell') {
    return generateCommitCommand(fullMessage, { shell: 'powershell' });
  }

  if (style === 'single') {
    return `git commit -m ${quoteShellArg(fullMessage, 'bash')}`;
  }

  if (style === 'multiple-m') {
    const flags = [`-m ${quoteShellArg(header, 'bash')}`];
    if (body) {
      flags.push(`-m ${quoteShellArg(body, 'bash')}`);
    }
    if (footers.length > 0) {
      flags.push(`-m ${quoteShellArg(footers.join('\n'), 'bash')}`);
    }
    return `git commit ${flags.join(' ')}`;
  }

  if (style === 'heredoc') {
    return `git commit -F - << 'EOF'\n${fullMessage}\nEOF`;
  }

  return `git commit -m ${quoteShellArg(header, 'bash')}`;
}

/**
 * Validates commit according to conventional commit guidelines
 */
export function validateCommit({
  type,
  scope,
  isBreaking,
  description,
  body,
  breakingDescription,
  useGitmoji,
  gitmoji,
  gitmojiFormat,
  gitmojiPosition,
}) {
  const issues = [];
  const cleanDesc = (description || '').trim();
  const cleanScope = (scope || '').trim();

  if (!type) {
    issues.push({ level: 'error', message: 'Commit type is required.' });
  }

  if (!cleanDesc) {
    issues.push({ level: 'error', message: 'Short description is required.' });
  } else {
    // Check first letter capitalization (ignoring any leading emoji/symbols)
    const firstAlpha = cleanDesc.match(/[a-zA-Z]/);
    if (firstAlpha && firstAlpha.index === 0) {
      const char = firstAlpha[0];
      if (char === char.toUpperCase() && char !== char.toLowerCase()) {
        issues.push({
          level: 'warning',
          message: 'Prefer lowercase for the first word in description (e.g. "add" instead of "Add").',
        });
      }
    }

    // Check trailing period
    if (cleanDesc.endsWith('.')) {
      issues.push({
        level: 'warning',
        message: 'Conventional commits avoid trailing periods at the end of the subject.',
      });
    }

    const { header } = formatCommit({
      type,
      scope,
      isBreaking,
      description,
      useGitmoji,
      gitmoji,
      gitmojiFormat,
      gitmojiPosition,
    });

    const headerLength = header.length;
    if (headerLength > 72) {
      issues.push({
        level: 'warning',
        message: `Header length (${headerLength} chars) exceeds 72 characters limit.`,
      });
    } else if (headerLength > 50) {
      issues.push({
        level: 'info',
        message: `Header length is ${headerLength} chars. Recommended ideal length is <= 50 chars.`,
      });
    }
  }

  if (cleanScope && /\s/.test(cleanScope)) {
    issues.push({
      level: 'warning',
      message: 'Scope should not contain spaces. Use kebab-case or slashes (e.g. "ui/button" or "user-auth").',
    });
  }

  if (isBreaking && !breakingDescription.trim()) {
    issues.push({
      level: 'info',
      message: 'You flagged a breaking change (!). Adding a "BREAKING CHANGE:" footer description is highly recommended to explain migration path.',
    });
  }

  if (body) {
    const lines = body.split('\n');
    const longLines = lines.filter((l) => l.length > 72);
    if (longLines.length > 0) {
      issues.push({
        level: 'info',
        message: `${longLines.length} line(s) in body exceed recommended 72 characters wrap limit.`,
      });
    }
  }

  return issues;
}
