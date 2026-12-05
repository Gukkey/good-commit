export const SPEC_URL = "https://www.conventionalcommits.org/en/v1.0.0/";
export const OPENCODE_URL = "https://opencode.ai/";
export const PULL_REQUEST_URL = "https://github.com/Gukkey/good-commit/pulls";

export const FAQS = [
  {
    question: "Is this website vibe coded?",
    answer: [
      {
        text: "Yes. I use(d) ",
      },
      { text: "opencode ", href: OPENCODE_URL },
      {
        text: " to build and update this. I do not have all the time to code my own. If you want to make this website a little less vibe coded you are always welcome to create a ",
      },
      {
        text: "pull request",
        href: PULL_REQUEST_URL,
      },
      { text: "." },
    ],
  },
  {
    question: "What is the Conventional Commits specification?",
    paragraphs: [
      [
        {
          text: "Conventional Commits is a specification for writing commit messages. A commit that follows it starts with a type that names the kind of change, then a short description, and optionally a body and footers. The shape is ",
        },
        { code: "<type>[optional scope]: <description>" },
        { text: "." },
      ],
      [
        { code: "feat" },
        { text: " means a new feature and " },
        { code: "fix" },
        { text: " means a bug fix. A breaking change is marked with " },
        { code: "!" },
        { text: " or a " },
        { code: "BREAKING CHANGE:" },
        {
          text: " footer. Because every commit has the same shape, people can read the history at a glance, and a CI/CD pipeline can read it too. A release tool in the pipeline can then bump the version and publish the release without anyone editing the version number by hand. The tool skips any commit that does not follow the format. The full rules are in the ",
        },
        { text: "Conventional Commits 1.0.0 specification", href: SPEC_URL },
        { text: "." },
      ],
    ],
  },
  {
    question:
      "How do I write a commit message that follows Conventional Commits?",
    answer: [
      {
        text: "Choose the type for the main change, add a scope when it helps name the affected area, and write a short description. The imperative mood, as in ",
      },
      { code: "change" },
      {
        text: ", a lowercase start, and no trailing period are conventions most teams use. Add a body after a blank line when the reason behind the change needs more space. Add footers such as ",
      },
      { code: "Closes #12" },
      {
        text: " when an issue should close. Split unrelated changes into separate commits when you can.",
      },
    ],
  },
  {
    question: "What is the difference between feat, fix, and chore?",
    answer: [
      { code: "feat" },
      { text: " introduces a new feature, as in " },
      { code: "feat(auth): add password reset" },
      { text: ". " },
      { code: "fix" },
      { text: " patches a bug, as in " },
      { code: "fix(login): keep the session after a refresh" },
      { text: ". " },
      { code: "chore" },
      { text: " covers upkeep that is neither, such as " },
      { code: "chore(deps): bump vite to 7" },
      {
        text: ". The type also affects the next version number if your project uses semantic versioning. After release 1.2.0, a release with only ",
      },
      { code: "fix" },
      { text: " commits is 1.2.1, and a release with a " },
      { code: "feat" },
      { text: " commit is 1.3.0. The specification defines only " },
      { code: "feat" },
      { text: " and " },
      { code: "fix" },
      { text: ". The other types, " },
      { code: "chore" },
      {
        text: " included, come from team conventions and tools such as commitlint.",
      },
    ],
  },
  {
    question: "How do Conventional Commits relate to SemVer?",
    paragraphs: [
      [
        {
          text: "A semantic version has three numbers: MAJOR.MINOR.PATCH. Conventional Commits maps each commit type to one of them. ",
        },
        { code: "fix" },
        { text: " raises the PATCH number, " },
        { code: "feat" },
        {
          text: " raises the MINOR number, and a breaking change raises the MAJOR number. Any type can carry a breaking change, so ",
        },
        { code: "chore!: drop Node 18 support" },
        { text: " counts as a MAJOR change." },
      ],
      [
        {
          text: "The specification gives other types no version meaning, and good-commit follows it, so ",
        },
        { code: "chore" },
        { text: ", " },
        { code: "docs" },
        {
          text: ", and the rest show no bump until you mark a breaking change. Other tools and presets may treat them differently. When a release contains several commits, the release takes the largest of their bumps. Release tools such as semantic-release and release-please read the commits since the last release, pick the next version by these rules, and write the changelog from them.",
        },
      ],
    ],
  },
  {
    question: "How do I mark a breaking change?",
    answer: [
      { text: "Put " },
      { code: "!" },
      { text: " immediately before the colon, as in " },
      { code: "feat(api)!:" },
      { text: ", or add a " },
      { code: "BREAKING CHANGE:" },
      { text: " footer. The " },
      { code: "!" },
      {
        text: " alone is enough. Use the footer when you need room to say what breaks and how users should migrate. ",
      },
      { code: "BREAKING-CHANGE" },
      { text: " works as the same footer token." },
    ],
  },
  {
    question: "Does good-commit upload my commit messages?",
    answer: [
      {
        text: "No. The commit messsages are generated locally in your browser and neither of your inputs nor commit messages are sent anywhere. Scopes, history, theme, and gitmoji preferences stay in your browser's local storage. Clearing this site's data removes them.",
      },
    ],
  },
];
