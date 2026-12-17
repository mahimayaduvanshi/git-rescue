/**
 * Git Rescue — Complete Categories, Common Panics & 16+ Decision-Tree Scenarios
 * Native ES Module (zero-build compatible)
 */

export const PANICS = [
  {
    id: "committed-to-main",
    title: "I committed to main",
    desc: "Move it to a new branch in 3 commands",
    scenarioId: "committed-to-main"
  },
  {
    id: "revert-pushed-shared",
    title: "I pushed wrong code",
    desc: "Undo it publicly without force-push",
    scenarioId: "revert-pushed-shared"
  },
  {
    id: "merge-abort",
    title: "Merge conflict!",
    desc: "Abort safely, or keep mine / theirs",
    scenarioId: "merge-abort"
  },
  {
    id: "recover-reflog",
    title: "I lost my changes",
    desc: "Recover from stash or Git reflog",
    scenarioId: "recover-reflog"
  }
];

export const CATEGORIES = [
  {
    id: "undo-commit",
    title: "Undo a Commit",
    desc: "Committed too early or to the wrong branch",
    tree: {
      question: "Have you already pushed this commit to a remote?",
      yesNo: true,
      options: [
        {
          label: "No, it's only local",
          crumb: "NOT PUSHED",
          hint: "N",
          next: {
            question: "Do you want to keep your changes in your working files?",
            yesNo: true,
            options: [
              { label: "Yes, keep my edits", crumb: "KEEP CHANGES", hint: "Y", scenarioId: "reset-soft" },
              { label: "No, erase commit and edits", crumb: "DISCARD CHANGES", hint: "N", scenarioId: "reset-hard" }
            ]
          }
        },
        {
          label: "Yes, it's already pushed",
          crumb: "ALREADY PUSHED",
          hint: "Y",
          next: {
            question: "Is this a shared or public branch (like main)?",
            yesNo: true,
            options: [
              { label: "Yes, shared/public branch", crumb: "SHARED BRANCH", hint: "Y", scenarioId: "revert-pushed-shared" },
              { label: "No, my solo feature branch", crumb: "SOLO BRANCH", hint: "N", scenarioId: "reset-pushed-solo" }
            ]
          }
        }
      ]
    }
  },
  {
    id: "fix-last-commit",
    title: "Fix Last Commit",
    desc: "Typo in message or forgot to include a file",
    tree: {
      question: "Do you only need to change the commit message?",
      yesNo: true,
      options: [
        { label: "Yes, update commit message", crumb: "FIX MESSAGE", hint: "Y", scenarioId: "amend-message" },
        { label: "No, I forgot to include a file", crumb: "ADD FORGOTTEN FILE", hint: "N", scenarioId: "amend-add-file" }
      ]
    }
  },
  {
    id: "merge-conflict",
    title: "Merge Conflict",
    desc: "Stuck mid-merge or need to pick one side",
    tree: {
      question: "Do you want to cancel the merge completely?",
      yesNo: true,
      options: [
        { label: "Yes, abort and undo merge", crumb: "ABORT MERGE", hint: "Y", scenarioId: "merge-abort" },
        {
          label: "No, resolve by keeping one side",
          crumb: "PICK ONE SIDE",
          hint: "N",
          next: {
            question: "Which version of the conflicted file do you want to keep?",
            yesNo: false,
            options: [
              { label: "Keep YOUR version (ours)", crumb: "KEEP OURS", hint: "1", scenarioId: "merge-keep-ours" },
              { label: "Keep THEIR version (theirs)", crumb: "KEEP THEIRS", hint: "2", scenarioId: "merge-keep-theirs" }
            ]
          }
        }
      ]
    }
  },
  {
    id: "branching",
    title: "Branching",
    desc: "Committed to main or need to rename current branch",
    tree: {
      question: "Did you commit to main by mistake (not pushed yet)?",
      yesNo: true,
      options: [
        { label: "Yes, move it off main", crumb: "COMMITTED TO MAIN", hint: "Y", scenarioId: "committed-to-main" },
        { label: "No, rename my current branch", crumb: "RENAME BRANCH", hint: "N", scenarioId: "branch-rename" }
      ]
    }
  },
  {
    id: "stashing",
    title: "Stashing",
    desc: "Temporarily hide work or bring back stashed changes",
    tree: {
      question: "Do you want to save your current uncommitted work?",
      yesNo: true,
      options: [
        { label: "Yes, stash current changes", crumb: "SAVE STASH", hint: "Y", scenarioId: "stash-save" },
        { label: "No, bring back my last stash", crumb: "POP STASH", hint: "N", scenarioId: "stash-pop" }
      ]
    }
  },
  {
    id: "save-unstage",
    title: "Save / Unstage",
    desc: "Added wrong file or want to discard local edits",
    tree: {
      question: "Do you want to unstage a file while keeping your edits?",
      yesNo: true,
      options: [
        { label: "Yes, unstage file (keep edits)", crumb: "UNSTAGE FILE", hint: "Y", scenarioId: "unstage-file" },
        { label: "No, discard all local edits permanently", crumb: "DISCARD FILE", hint: "N", scenarioId: "discard-file" }
      ]
    }
  },
  {
    id: "push-pull",
    title: "Push / Pull Trouble",
    desc: "Rejected push, diverged branch, or aborting rebase",
    tree: {
      question: "Was your push rejected because remote has new commits?",
      yesNo: true,
      options: [
        { label: "Yes, replay mine on top of remote", crumb: "PULL REBASE & PUSH", hint: "Y", scenarioId: "pull-rebase-push" },
        { label: "No, abort a messy in-progress rebase", crumb: "ABORT REBASE", hint: "N", scenarioId: "rebase-abort" }
      ]
    }
  },
  {
    id: "history-recovery",
    title: "History & Recovery",
    desc: "Inspect commits or recover deleted commits via reflog",
    tree: {
      question: "Need to recover a commit you accidentally reset or deleted?",
      yesNo: true,
      options: [
        { label: "Yes, recover lost commit via reflog", crumb: "REFLOG RECOVERY", hint: "Y", scenarioId: "recover-reflog" },
        { label: "No, view a clean visual commit history", crumb: "VISUAL LOG", hint: "N", scenarioId: "visual-log" }
      ]
    }
  }
];

export const SCENARIOS = {
  "reset-soft": {
    id: "reset-soft",
    categoryId: "undo-commit",
    title: "Undo last local commit and keep changes",
    dangerLevel: "SAFE",
    commands: ["git reset --soft HEAD~1"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Moves your branch pointer back one commit while keeping all modified files intact and staged for your next commit.",
    useWhen:
      "You committed too early locally, want to split your work, or need to keep editing before committing again.",
    sanityCheck: "Run git status to verify your changes remain staged in your working tree.",
    sanityCmd: "git status"
  },
  "reset-hard": {
    id: "reset-hard",
    categoryId: "undo-commit",
    title: "Erase last local commit and discard edits",
    dangerLevel: "DANGER",
    commands: ["git reset --hard HEAD~1"],
    placeholders: [],
    warning:
      "Destructive working-tree reset: the last commit and any uncommitted edits to tracked files will be wiped immediately. Untracked files are left untouched.",
    reflogLink: true,
    whatItDoes:
      "Rewinds HEAD back one commit and resets both the staging index and working directory to match that previous commit.",
    useWhen:
      "You made a local throwaway commit and are certain you want every tracked change in it permanently discarded.",
    sanityCheck: "Inspect git status and git log -n 3 --oneline before running so you know exactly what is being removed.",
    sanityCmd: "git status && git log -n 3 --oneline"
  },
  "revert-pushed-shared": {
    id: "revert-pushed-shared",
    categoryId: "undo-commit",
    title: "Safely undo a pushed commit on a shared branch",
    dangerLevel: "SAFE",
    commands: ["git revert HEAD", "git push"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Creates a new commit that applies the exact inverse of the bad commit and pushes it cleanly without rewriting shared history.",
    useWhen:
      "You already pushed wrong code to main or a shared team branch and need to undo it without breaking anyone else's clone.",
    sanityCheck: "Confirm HEAD is the exact commit you want to reverse before running revert.",
    sanityCmd: "git log -n 2 --oneline"
  },
  "reset-pushed-solo": {
    id: "reset-pushed-solo",
    categoryId: "undo-commit",
    title: "Remove pushed commit on a solo branch",
    dangerLevel: "CAREFUL",
    commands: ["git reset --soft HEAD~1", "git push --force-with-lease"],
    placeholders: [],
    warning:
      "Rewrites remote branch history. Only use on a personal branch where nobody else has pulled your commits. Never run this on main.",
    reflogLink: false,
    whatItDoes:
      "Undoes the last commit locally while keeping files staged, then updates the remote branch only if no upstream changes arrived.",
    useWhen:
      "You pushed a premature commit to your own feature branch and want a clean history before review.",
    sanityCheck: "Confirm you are on your solo branch and not main before pushing.",
    sanityCmd: "git branch --show-current"
  },
  "amend-message": {
    id: "amend-message",
    categoryId: "fix-last-commit",
    title: "Fix typo in the last commit message",
    dangerLevel: "CAREFUL",
    commands: ['git commit --amend -m "<new-message>"'],
    placeholders: ["<new-message>"],
    varHints: {
      "<new-message>": {
        label: "New commit message",
        placeholder: "fix: handle null payload in parser"
      }
    },
    warning:
      "Amending replaces the previous commit hash. Only amend commits that have not been pushed to a shared branch.",
    reflogLink: false,
    whatItDoes:
      "Updates the commit message on HEAD in place without altering any staged or committed file contents.",
    useWhen:
      "You made a typo, left out a ticket reference, or wrote an unclear message on your latest local commit.",
    sanityCheck: "Verify the updated commit message appears as expected in git log -n 1.",
    sanityCmd: "git log -n 1"
  },
  "amend-add-file": {
    id: "amend-add-file",
    categoryId: "fix-last-commit",
    title: "Add a forgotten file to the last commit",
    dangerLevel: "CAREFUL",
    commands: ["git add <file>", "git commit --amend --no-edit"],
    placeholders: ["<file>"],
    varHints: {
      "<file>": {
        label: "File path to include",
        placeholder: "src/config.ts"
      }
    },
    warning:
      "Amending generates a new commit hash. Avoid amending commits that are already pushed to a shared branch.",
    reflogLink: false,
    whatItDoes:
      "Stages the forgotten file and folds it directly into your previous commit while keeping its existing commit message.",
    useWhen:
      "You just ran git commit and immediately noticed one updated or new file was left behind.",
    sanityCheck: "Check the file list inside the updated commit with git show --stat HEAD.",
    sanityCmd: "git show --stat HEAD"
  },
  "merge-abort": {
    id: "merge-abort",
    categoryId: "merge-conflict",
    title: "Abort an in-progress merge safely",
    dangerLevel: "SAFE",
    commands: ["git merge --abort"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Cancels the conflicted merge, clears conflict markers, and returns your repository to its exact state before merging.",
    useWhen:
      "A merge triggered unexpected conflicts and you want to cleanly back out and reassess.",
    sanityCheck: "Run git status to confirm no merge state or unmerged files remain.",
    sanityCmd: "git status"
  },
  "merge-keep-ours": {
    id: "merge-keep-ours",
    categoryId: "merge-conflict",
    title: "Resolve conflict by keeping your version",
    dangerLevel: "CAREFUL",
    commands: ["git checkout --ours <file>", "git add <file>"],
    placeholders: ["<file>"],
    varHints: {
      "<file>": {
        label: "Conflicted file path",
        placeholder: "package.json"
      }
    },
    warning:
      "Discards all incoming changes from the merged branch in that file. Make sure no lines from their version are needed.",
    reflogLink: false,
    whatItDoes:
      "Checks out your current branch's copy of the conflicted file and marks the conflict resolved in the staging area.",
    useWhen:
      "During a merge conflict, your local branch holds the version of the file that must win.",
    sanityCheck: "Check git status and finish with git commit once all conflicted files are resolved.",
    sanityCmd: "git status"
  },
  "merge-keep-theirs": {
    id: "merge-keep-theirs",
    categoryId: "merge-conflict",
    title: "Resolve conflict by keeping their version",
    dangerLevel: "CAREFUL",
    commands: ["git checkout --theirs <file>", "git add <file>"],
    placeholders: ["<file>"],
    varHints: {
      "<file>": {
        label: "Conflicted file path",
        placeholder: "schema.sql"
      }
    },
    warning:
      "Overwrites your local branch's changes in that file with the incoming branch's copy.",
    reflogLink: false,
    whatItDoes:
      "Accepts the incoming branch's version of the conflicted file and marks it staged as resolved.",
    useWhen:
      "During a merge conflict, the incoming branch has the authoritative version of that file.",
    sanityCheck: "Verify no unmerged paths remain in git status before committing the merge.",
    sanityCmd: "git status"
  },
  "committed-to-main": {
    id: "committed-to-main",
    categoryId: "branching",
    title: "Move local commit from main to a new branch",
    dangerLevel: "CAREFUL",
    commands: [
      "git branch <new-branch>",
      "git reset --hard HEAD~1",
      "git switch <new-branch>"
    ],
    placeholders: ["<new-branch>"],
    varHints: {
      "<new-branch>": {
        label: "New branch name",
        placeholder: "feat/fix-login"
      }
    },
    warning:
      "Check that git status is clean (no uncommitted edits) before running git reset --hard HEAD~1, otherwise uncommitted tracked edits will be lost.",
    reflogLink: false,
    whatItDoes:
      "Creates a new branch pointing at your commit, rolls main back one commit, and switches you onto the new branch with your commit preserved.",
    useWhen:
      "You accidentally committed directly on main locally and have not pushed yet.",
    sanityCheck: "Run git status FIRST to confirm a clean working tree, and git log -n 2 after switching.",
    sanityCmd: "git status"
  },
  "branch-rename": {
    id: "branch-rename",
    categoryId: "branching",
    title: "Rename the current local branch",
    dangerLevel: "SAFE",
    commands: ["git branch -m <new-name>"],
    placeholders: ["<new-name>"],
    varHints: {
      "<new-name>": {
        label: "New branch name",
        placeholder: "feat/user-settings"
      }
    },
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Renames your active local branch in place without modifying any commits or working files.",
    useWhen:
      "You made a typo in your branch name or need it to match your team's naming convention before pushing.",
    sanityCheck: "Confirm the new active branch name with git branch --show-current.",
    sanityCmd: "git branch --show-current"
  },
  "stash-save": {
    id: "stash-save",
    categoryId: "stashing",
    title: "Stash current uncommitted work with a note",
    dangerLevel: "SAFE",
    commands: ['git stash push -m "<wip-note>"'],
    placeholders: ["<wip-note>"],
    varHints: {
      "<wip-note>": {
        label: "Short stash note",
        placeholder: "wip: auth validation"
      }
    },
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Temporarily saves your staged and unstaged changes onto the stash stack with a label and restores a clean working tree.",
    useWhen:
      "You need to switch branches or pull updates urgently without committing unfinished changes.",
    sanityCheck: "Confirm your stash is recorded and your working tree is clean.",
    sanityCmd: "git stash list"
  },
  "stash-pop": {
    id: "stash-pop",
    categoryId: "stashing",
    title: "Bring back your most recent stash",
    dangerLevel: "SAFE",
    commands: ["git stash pop"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Reapplies the latest stashed changes to your working tree and removes that entry from the stash stack.",
    useWhen:
      "You are back on the right branch and ready to continue working on the changes you stashed earlier.",
    sanityCheck: "Run git status to verify restored files and check for any merge conflicts.",
    sanityCmd: "git status"
  },
  "unstage-file": {
    id: "unstage-file",
    categoryId: "save-unstage",
    title: "Unstage a file while keeping local edits",
    dangerLevel: "SAFE",
    commands: ["git restore --staged <file>"],
    placeholders: ["<file>"],
    varHints: {
      "<file>": {
        label: "File path to unstage",
        placeholder: ".env.local"
      }
    },
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Removes the file from the staging area so it will not be included in the next commit, while leaving your file edits untouched.",
    useWhen:
      "You ran git add . and accidentally staged a file you want to keep out of this commit.",
    sanityCheck: "Confirm the file moved back to 'Changes not staged for commit'.",
    sanityCmd: "git status"
  },
  "discard-file": {
    id: "discard-file",
    categoryId: "save-unstage",
    title: "Discard all local edits to a file permanently",
    dangerLevel: "DANGER",
    commands: ["git restore <file>"],
    placeholders: ["<file>"],
    varHints: {
      "<file>": {
        label: "File path to discard",
        placeholder: "src/index.ts"
      }
    },
    warning:
      "Uncommitted edits cannot be recovered once discarded. Unlike committed changes, Git reflog cannot bring back overwritten working-tree edits.",
    reflogLink: false,
    whatItDoes:
      "Overwrites the file in your working directory with the clean version from your last commit.",
    useWhen:
      "You edited a tracked file by mistake and want to permanently throw away all local changes to it.",
    sanityCheck: "Preview what will be erased with git diff before running restore.",
    sanityCmd: "git diff"
  },
  "pull-rebase-push": {
    id: "pull-rebase-push",
    categoryId: "push-pull",
    title: "Fix rejected push when remote has new commits",
    dangerLevel: "CAREFUL",
    commands: ["git pull --rebase", "git push"],
    placeholders: [],
    warning:
      "If your commits modify the same lines as incoming remote commits, rebase will pause for conflict resolution. Fix conflicts, git add, then run git rebase --continue.",
    reflogLink: false,
    whatItDoes:
      "Fetches remote commits, replays your local commits cleanly on top of the updated remote branch, and pushes.",
    useWhen:
      "Your git push was rejected because remote contains commits you do not have locally yet.",
    sanityCheck: "Make sure your working tree is clean (commit or stash edits) before pulling with rebase.",
    sanityCmd: "git status"
  },
  "rebase-abort": {
    id: "rebase-abort",
    categoryId: "push-pull",
    title: "Abort a messy or stuck rebase",
    dangerLevel: "SAFE",
    commands: ["git rebase --abort"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Stops the active rebase immediately and restores your branch and working tree to their exact pre-rebase state.",
    useWhen:
      "You hit messy conflicts mid-rebase and want to safely cancel and return to where you started.",
    sanityCheck: "Run git status to confirm you are no longer mid-rebase.",
    sanityCmd: "git status"
  },
  "recover-reflog": {
    id: "recover-reflog",
    categoryId: "history-recovery",
    title: "Recover a deleted or reset commit via reflog",
    dangerLevel: "SAFE",
    commands: ["git reflog", "git checkout -b rescue-branch <commit-hash>"],
    placeholders: ["<commit-hash>"],
    varHints: {
      "<commit-hash>": {
        label: "Commit hash from reflog",
        placeholder: "a1b2c3d"
      }
    },
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Shows your local HEAD history (including reset or deleted commits) and creates a safe rescue branch at the chosen commit hash.",
    useWhen:
      "You ran git reset --hard, deleted a branch, or lost a commit and need to bring it back.",
    sanityCheck: "Run git reflog first, copy the short hash right before the mistake, and paste it above.",
    sanityCmd: "git reflog -n 10"
  },
  "visual-log": {
    id: "visual-log",
    categoryId: "history-recovery",
    title: "View a clean visual commit graph",
    dangerLevel: "SAFE",
    commands: ["git log --oneline --graph --all -n 15"],
    placeholders: [],
    warning: "",
    reflogLink: false,
    whatItDoes:
      "Displays the last 15 commits across all branches as a compact ASCII branch graph.",
    useWhen:
      "You want to see where branches diverged or confirm which commit HEAD points to before acting.",
    sanityCheck: "Read-only command — safe to run at any time without altering files or history.",
    sanityCmd: "git status -sb"
  }
};
