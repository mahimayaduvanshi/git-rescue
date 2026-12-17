/**
 * Git Rescue — Complete 100 Unique Reference Commands & Categories
 * Native ES Module (zero-build compatible)
 */

export const COMMAND_CATEGORIES = [
  "All",
  "Setup",
  "Daily",
  "Undo",
  "Branching",
  "Merge & Rebase",
  "Conflicts",
  "Stashing",
  "Remote",
  "History",
  "Tags",
  "Recovery",
  "Clean",
  "Advanced"
];

export const COMMANDS = [
  // Setup (5)
  {
    command: "git init",
    category: "Setup",
    meaning: "Initialize a new empty Git repository in the current folder.",
    dangerLevel: "SAFE"
  },
  {
    command: "git clone <url>",
    category: "Setup",
    meaning: "Download a remote repository and its full history into a new local folder.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git config --global user.name "Your Name"',
    category: "Setup",
    meaning: "Set your global Git author name for all commits on this machine.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git config --global user.email "you@email.com"',
    category: "Setup",
    meaning: "Set your global Git author email address for all commits.",
    dangerLevel: "SAFE"
  },
  {
    command: "git config --list",
    category: "Setup",
    meaning: "Print all active Git configuration settings from system, global, and local scopes.",
    dangerLevel: "SAFE"
  },

  // Daily (12)
  {
    command: "git status",
    category: "Daily",
    meaning: "Show current branch, staged files, unstaged edits, and untracked files.",
    dangerLevel: "SAFE"
  },
  {
    command: "git add <file>",
    category: "Daily",
    meaning: "Stage a specific modified or new file for the next commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git add .",
    category: "Daily",
    meaning: "Stage all modified, new, and deleted files in the current directory tree.",
    dangerLevel: "CAREFUL"
  },
  {
    command: 'git commit -m "message"',
    category: "Daily",
    meaning: "Record staged changes in a new commit with an inline message.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push",
    category: "Daily",
    meaning: "Upload committed local branch changes to the configured remote branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git pull",
    category: "Daily",
    meaning: "Fetch commits from the remote repository and merge them into your current branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git fetch",
    category: "Daily",
    meaning: "Download remote branches and tags without modifying your local working files.",
    dangerLevel: "SAFE"
  },
  {
    command: "git diff",
    category: "Daily",
    meaning: "Show line-by-line unstaged changes between your working tree and staging area.",
    dangerLevel: "SAFE"
  },
  {
    command: "git diff --staged",
    category: "Daily",
    meaning: "Show line-by-line changes currently staged for the next commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git log",
    category: "Daily",
    meaning: "Display full commit history starting from the current HEAD commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git log --oneline",
    category: "Daily",
    meaning: "Display compact commit history with one line per commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git log --oneline --graph --all",
    category: "Daily",
    meaning: "Visualize commit history and branch topology across all branches.",
    dangerLevel: "SAFE"
  },

  // Undo (9)
  {
    command: "git reset --soft HEAD~1",
    category: "Undo",
    meaning: "Undo the last local commit while keeping all changes staged.",
    dangerLevel: "SAFE"
  },
  {
    command: "git reset --mixed HEAD~1",
    category: "Undo",
    meaning: "Undo the last local commit and unstage changes while keeping working files.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git reset --hard HEAD~1",
    category: "Undo",
    meaning: "Permanently delete the last commit and discard all tracked working changes.",
    dangerLevel: "DANGER"
  },
  {
    command: "git revert HEAD",
    category: "Undo",
    meaning: "Create a new commit that safely reverses the changes from the latest commit.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git commit --amend -m "new message"',
    category: "Undo",
    meaning: "Replace the message of your most recent commit without changing its files.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git commit --amend --no-edit",
    category: "Undo",
    meaning: "Fold newly staged changes into the last commit while keeping its message.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git restore <file>",
    category: "Undo",
    meaning: "Discard all uncommitted local edits in a tracked file permanently.",
    dangerLevel: "DANGER"
  },
  {
    command: "git restore --staged <file>",
    category: "Undo",
    meaning: "Unstage a file from the index while keeping your local edits intact.",
    dangerLevel: "SAFE"
  },
  {
    command: "git checkout -- <file>",
    category: "Undo",
    meaning: "Legacy command to discard uncommitted working-tree changes in a file.",
    dangerLevel: "DANGER"
  },

  // Branching (11)
  {
    command: "git branch",
    category: "Branching",
    meaning: "List all local branches and highlight the currently checked-out branch.",
    dangerLevel: "SAFE"
  },
  {
    command: "git branch <name>",
    category: "Branching",
    meaning: "Create a new local branch at the current commit without switching to it.",
    dangerLevel: "SAFE"
  },
  {
    command: "git switch <name>",
    category: "Branching",
    meaning: "Switch your working tree to an existing branch.",
    dangerLevel: "SAFE"
  },
  {
    command: "git switch -c <name>",
    category: "Branching",
    meaning: "Create a new branch and switch to it immediately.",
    dangerLevel: "SAFE"
  },
  {
    command: "git switch -",
    category: "Branching",
    meaning: "Toggle quickly back to the previous branch you were on.",
    dangerLevel: "SAFE"
  },
  {
    command: "git checkout -b <name>",
    category: "Branching",
    meaning: "Create a new branch and check it out using the classic checkout command.",
    dangerLevel: "SAFE"
  },
  {
    command: "git branch -d <name>",
    category: "Branching",
    meaning: "Safely delete a local branch only if its changes have been merged.",
    dangerLevel: "SAFE"
  },
  {
    command: "git branch -D <name>",
    category: "Branching",
    meaning: "Force-delete a local branch even if it contains unmerged commits.",
    dangerLevel: "DANGER"
  },
  {
    command: "git branch -m <new-name>",
    category: "Branching",
    meaning: "Rename the currently checked-out local branch.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push -u origin <branch>",
    category: "Branching",
    meaning: "Push a new local branch to origin and set up remote tracking.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push origin --delete <branch>",
    category: "Branching",
    meaning: "Permanently delete a branch from the remote repository.",
    dangerLevel: "DANGER"
  },

  // Merge & Rebase (9)
  {
    command: "git merge <branch>",
    category: "Merge & Rebase",
    meaning: "Combine commits from the specified branch into your current branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git merge --abort",
    category: "Merge & Rebase",
    meaning: "Cancel an in-progress conflicted merge and restore pre-merge state.",
    dangerLevel: "SAFE"
  },
  {
    command: "git merge --continue",
    category: "Merge & Rebase",
    meaning: "Finalize an in-progress merge commit after resolving all conflicts.",
    dangerLevel: "SAFE"
  },
  {
    command: "git rebase main",
    category: "Merge & Rebase",
    meaning: "Replay your current branch commits cleanly on top of the latest main branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git rebase -i HEAD~3",
    category: "Merge & Rebase",
    meaning: "Interactively squash, reorder, edit, or drop the last 3 local commits.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git rebase --abort",
    category: "Merge & Rebase",
    meaning: "Cancel an active rebase and return the branch to its original pre-rebase state.",
    dangerLevel: "SAFE"
  },
  {
    command: "git rebase --continue",
    category: "Merge & Rebase",
    meaning: "Proceed to the next commit in a rebase after resolving and staging conflicts.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git cherry-pick <commit>",
    category: "Merge & Rebase",
    meaning: "Copy a single commit from another branch onto your current branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git cherry-pick --abort",
    category: "Merge & Rebase",
    meaning: "Cancel a conflicted cherry-pick and restore your branch cleanly.",
    dangerLevel: "SAFE"
  },

  // Conflicts (5)
  {
    command: "git diff --name-only --diff-filter=U",
    category: "Conflicts",
    meaning: "List only the file paths that currently have unresolved merge conflicts.",
    dangerLevel: "SAFE"
  },
  {
    command: "git checkout --ours <file>",
    category: "Conflicts",
    meaning: "Resolve a conflicted file by keeping your current branch's version.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git checkout --theirs <file>",
    category: "Conflicts",
    meaning: "Resolve a conflicted file by accepting the incoming branch's version.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git commit",
    category: "Conflicts",
    meaning: "Complete the merge once all conflicted files have been resolved and staged.",
    dangerLevel: "SAFE"
  },
  {
    command: "git mergetool",
    category: "Conflicts",
    meaning: "Launch your configured visual diff/merge tool to resolve conflicts.",
    dangerLevel: "SAFE"
  },

  // Stashing (10)
  {
    command: "git stash",
    category: "Stashing",
    meaning: "Temporarily save tracked uncommitted changes and clean your working tree.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git stash push -m "wip"',
    category: "Stashing",
    meaning: "Stash current changes with a descriptive custom label.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash -u",
    category: "Stashing",
    meaning: "Stash tracked changes along with untracked new files.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash list",
    category: "Stashing",
    meaning: "Show all saved stash entries along with their stack indices and labels.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash pop",
    category: "Stashing",
    meaning: "Apply the most recent stash to your working tree and remove it from the stack.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash apply",
    category: "Stashing",
    meaning: "Apply the most recent stash to your working tree while keeping it saved.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash drop",
    category: "Stashing",
    meaning: "Delete the latest stash entry permanently from the stash stack.",
    dangerLevel: "DANGER"
  },
  {
    command: "git stash clear",
    category: "Stashing",
    meaning: "Delete every saved stash entry permanently.",
    dangerLevel: "DANGER"
  },
  {
    command: "git stash show -p",
    category: "Stashing",
    meaning: "Inspect the full line-by-line diff stored inside the latest stash.",
    dangerLevel: "SAFE"
  },
  {
    command: "git stash branch <name>",
    category: "Stashing",
    meaning: "Create a new branch from the stash's base commit and pop the stash onto it.",
    dangerLevel: "SAFE"
  },

  // Remote (8)
  {
    command: "git remote -v",
    category: "Remote",
    meaning: "Display configured remote names and their fetch/push URLs.",
    dangerLevel: "SAFE"
  },
  {
    command: "git remote add origin <url>",
    category: "Remote",
    meaning: "Link your local repository to a remote repository named origin.",
    dangerLevel: "SAFE"
  },
  {
    command: "git remote remove origin",
    category: "Remote",
    meaning: "Disconnect the remote named origin from your local repository config.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git push origin main",
    category: "Remote",
    meaning: "Push local commits from your main branch to the origin remote.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git pull origin main",
    category: "Remote",
    meaning: "Fetch and merge the latest commits from origin's main branch.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git fetch origin",
    category: "Remote",
    meaning: "Download updates from origin without altering your local branches.",
    dangerLevel: "SAFE"
  },
  {
    command: "git fetch --prune",
    category: "Remote",
    meaning: "Fetch updates and clean up stale remote-tracking branches deleted on remote.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push --force-with-lease",
    category: "Remote",
    meaning: "Force-push only if nobody else has pushed new commits to the remote branch.",
    dangerLevel: "CAREFUL"
  },

  // History (8)
  {
    command: "git show <commit>",
    category: "History",
    meaning: "Display commit metadata and full patch diff for a specific commit hash.",
    dangerLevel: "SAFE"
  },
  {
    command: "git show HEAD",
    category: "History",
    meaning: "Inspect the message, author, and diff of the most recent commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git blame <file>",
    category: "History",
    meaning: "Annotate every line of a file with the commit hash and author who last changed it.",
    dangerLevel: "SAFE"
  },
  {
    command: "git diff HEAD~1 HEAD",
    category: "History",
    meaning: "Compare all file changes introduced by the latest commit.",
    dangerLevel: "SAFE"
  },
  {
    command: "git diff main..feature",
    category: "History",
    meaning: "Show all differences between the tips of main and feature branches.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git log --author="name"',
    category: "History",
    meaning: "Filter commit history to show only commits authored by a matching name.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git log --since="2 weeks ago"',
    category: "History",
    meaning: "Filter commit history to commits made within the last two weeks.",
    dangerLevel: "SAFE"
  },
  {
    command: "git log -p",
    category: "History",
    meaning: "Show commit history together with the full patch diff for each commit.",
    dangerLevel: "SAFE"
  },

  // Tags (6)
  {
    command: "git tag",
    category: "Tags",
    meaning: "List all existing tags in the repository alphabetically.",
    dangerLevel: "SAFE"
  },
  {
    command: "git tag v1.0.0",
    category: "Tags",
    meaning: "Create a lightweight tag pointing to the current HEAD commit.",
    dangerLevel: "SAFE"
  },
  {
    command: 'git tag -a v1.0.0 -m "release"',
    category: "Tags",
    meaning: "Create an annotated release tag with author, date, and message metadata.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push origin v1.0.0",
    category: "Tags",
    meaning: "Push a specific local tag to the origin remote.",
    dangerLevel: "SAFE"
  },
  {
    command: "git push origin --tags",
    category: "Tags",
    meaning: "Push all local tags to the origin remote at once.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git tag -d v1.0.0",
    category: "Tags",
    meaning: "Delete a tag from your local repository.",
    dangerLevel: "CAREFUL"
  },

  // Recovery (4)
  {
    command: "git reflog",
    category: "Recovery",
    meaning: "Show the local timeline of HEAD moves so you can find reset or deleted commits.",
    dangerLevel: "SAFE"
  },
  {
    command: "git reset --hard <commit-from-reflog>",
    category: "Recovery",
    meaning: "Restore your branch to an earlier commit hash found in git reflog.",
    dangerLevel: "DANGER"
  },
  {
    command: "git fsck --lost-found",
    category: "Recovery",
    meaning: "Scan Git's object database for dangling commits or blobs to recover lost work.",
    dangerLevel: "SAFE"
  },
  {
    command: "git checkout <commit> -- <file>",
    category: "Recovery",
    meaning: "Restore a single file as it existed in a specific past commit.",
    dangerLevel: "CAREFUL"
  },

  // Clean (4)
  {
    command: "git clean -n",
    category: "Clean",
    meaning: "Dry run listing which untracked files would be deleted without removing them.",
    dangerLevel: "SAFE"
  },
  {
    command: "git clean -fd",
    category: "Clean",
    meaning: "Permanently delete all untracked files and untracked folders.",
    dangerLevel: "DANGER"
  },
  {
    command: "git rm --cached <file>",
    category: "Clean",
    meaning: "Stop tracking a file in Git while keeping the file on your local disk.",
    dangerLevel: "CAREFUL"
  },
  {
    command: "git rm -r --cached .",
    category: "Clean",
    meaning: "Clear the Git index so updated .gitignore rules apply cleanly to tracked files.",
    dangerLevel: "CAREFUL"
  },

  // Advanced (9)
  {
    command: "git bisect start",
    category: "Advanced",
    meaning: "Start a binary search across commit history to isolate which commit introduced a bug.",
    dangerLevel: "SAFE"
  },
  {
    command: "git bisect bad",
    category: "Advanced",
    meaning: "Mark the current commit as broken during an active git bisect session.",
    dangerLevel: "SAFE"
  },
  {
    command: "git bisect good <commit>",
    category: "Advanced",
    meaning: "Mark a known working commit during bisect so Git checks the midpoint.",
    dangerLevel: "SAFE"
  },
  {
    command: "git bisect reset",
    category: "Advanced",
    meaning: "End the git bisect session and return HEAD to your original branch.",
    dangerLevel: "SAFE"
  },
  {
    command: "git shortlog -sn",
    category: "Advanced",
    meaning: "Summarize commit counts per contributor sorted from highest to lowest.",
    dangerLevel: "SAFE"
  },
  {
    command: "git archive --format=zip HEAD > project.zip",
    category: "Advanced",
    meaning: "Export a clean zip archive of the repository at HEAD without the .git folder.",
    dangerLevel: "SAFE"
  },
  {
    command: "git worktree add ../feature feature",
    category: "Advanced",
    meaning: "Check out another branch in a separate directory simultaneously without stashing.",
    dangerLevel: "SAFE"
  },
  {
    command: "git worktree list",
    category: "Advanced",
    meaning: "List all active linked working trees and their checked-out branches.",
    dangerLevel: "SAFE"
  },
  {
    command: "git gc",
    category: "Advanced",
    meaning: "Run Git garbage collection to compress objects and optimize local repository storage.",
    dangerLevel: "SAFE"
  }
];
