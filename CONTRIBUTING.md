# Contributing to SureCookie

Thank you for your interest in contributing to SureCookie! This document provides guidelines and instructions for contributing to the project.

**Table of Contents:**

- [Code of Conduct](#code-of-conduct)
- [Ways to Contribute](#ways-to-contribute)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Documentation](#documentation)
- [Issue Guidelines](#issue-guidelines)
- [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

**Examples of behavior that contributes to a positive environment:**

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**

- The use of sexualized language or imagery
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without explicit permission
- Other conduct which could reasonably be considered inappropriate in a professional setting

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported by contacting the project team at **support@brainstormforce.com**. All complaints will be reviewed and investigated promptly and fairly.

---

## Ways to Contribute

### 1. Report Bugs

Found a bug? Please [create an issue](https://github.com/brainstormforce/surecookie/issues/new) with:

- Clear, descriptive title
- Steps to reproduce the problem
- Expected behavior vs. actual behavior
- WordPress version, PHP version, browser (if relevant)
- Screenshots or error messages (if applicable)

**Before reporting:**
- Search existing issues to avoid duplicates
- Check if the bug exists in the latest version

### 2. Suggest Features

Have an idea? We'd love to hear it! [Open a feature request](https://github.com/brainstormforce/surecookie/issues/new) with:

- Clear description of the feature
- Use case and benefits
- Proposed implementation (optional)
- Mockups or examples (if applicable)

### 3. Submit Pull Requests

Code contributions are welcome! See [Pull Request Process](#pull-request-process) below.

### 4. Improve Documentation

Documentation improvements are highly valued:

- Fix typos or clarify existing docs
- Add missing documentation
- Create tutorials or how-to guides
- Improve code examples

See [docs/](docs/) directory for documentation files.

### 5. Translate

Help make SureCookie available in more languages:

- Translate strings via [WordPress.org Translation](https://translate.wordpress.org/)
- Update POT files for new strings
- Test translations in your language

### 6. Answer Questions

Help other users by:

- Responding to issues on GitHub
- Answering questions on WordPress.org support forums
- Sharing your knowledge in the community

---

## Getting Started

### Prerequisites

Before contributing code, ensure you have:

- ✅ **PHP 8.0+** (check: `php -v`)
- ✅ **Node 18.15.0** (check: `node -v`)
- ✅ **npm 9.5.0+** (check: `npm -v`)
- ✅ **Composer 2.x** (check: `composer --version`)
- ✅ **WordPress 6.7+** (local development environment)

### Setup Development Environment

**1. Fork the repository**

Click the "Fork" button on the [SureCookie GitHub repository](https://github.com/brainstormforce/surecookie).

**2. Clone your fork**

```bash
git clone https://github.com/YOUR-USERNAME/surecookie.git
cd surecookie
```

**3. Add upstream remote**

```bash
git remote add upstream https://github.com/brainstormforce/surecookie.git
```

**4. Install dependencies**

```bash
# Install PHP dependencies
composer install

# Install JavaScript dependencies
npm install
```

**5. Build assets**

```bash
# Development build with watch mode
npm start

# Production build
npm run build
```

**6. Activate plugin**

Copy plugin to WordPress `/wp-content/plugins/` directory and activate via WordPress admin or WP-CLI:

```bash
wp plugin activate surecookie
```

**For detailed setup instructions, see [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md).**

---

### ⚠️ Force-UI Dependency Issue

**Important:** SureCookie uses `@bsf/force-ui` component library, which is **private** and hosted on GitHub (not npm). External contributors may encounter issues installing this dependency.

**Workarounds:**

1. **Request Access:** Contact Brainstorm Force for Force-UI repository access
2. **Mock Force-UI:** Replace Force-UI components with standard React components for local development
3. **Skip Frontend:** Focus on PHP/backend contributions (doesn't require Force-UI)

**Status:** This is a known barrier to external contributions. We plan to address this in future releases.

**Reference:** [CHANGELOG.md - Known Issues](CHANGELOG.md#known-issues)

---

## Development Workflow

### Branch Naming Conventions

Use descriptive branch names following this pattern:

```
<type>/<short-description>
```

**Types:**
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Adding tests
- `chore/` - Maintenance tasks

**Examples:**
```bash
git checkout -b feature/consent-banner-animations
git checkout -b fix/ip-address-logging-bug
git checkout -b docs/update-api-reference
```

### Commit Message Format

Follow this format for commit messages (enforced by CI):

```
<type>: <subject>

[optional body]

[optional footer]
```

**Types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code formatting (no logic change)
- `refactor:` - Code restructuring
- `test:` - Adding or updating tests
- `chore:` - Maintenance, dependencies, tooling

**Examples:**

```
feat: add cookie consent expiration setting

Added new setting to configure consent cookie expiration time.
Defaults to 365 days, configurable in admin dashboard.

Closes #123
```

```
fix: prevent duplicate consent log entries

Fixed race condition causing duplicate log entries when
user rapidly clicks accept/reject buttons.

Fixes #456
```

**Rules:**
- Keep subject line under 72 characters
- Use imperative mood ("add" not "added")
- Don't capitalize first letter after type
- No period at the end of subject
- Separate body from subject with blank line
- Reference issues in footer (`Fixes #123`, `Closes #456`)

**Reference:** [docs/CODING-STANDARDS.md](docs/CODING-STANDARDS.md#git-commit-format)

---

## Coding Standards

SureCookie follows strict coding standards enforced by automated tools.

### PHP Standards

**Follow WordPress Coding Standards (WPCS):**

- PSR-12 compatible with WordPress conventions
- All files must pass PHPCS checks
- PHPStan Level 8 static analysis required

**Run checks:**

```bash
# Check code style
composer run lint

# Auto-fix code style issues
composer run format

# Run PHPStan static analysis
composer run phpstan

# Run all checks
npm run scanner
```

### JavaScript Standards

**Follow WordPress JavaScript Coding Standards:**

- ESLint configuration via `@wordpress/eslint-plugin`
- Prettier for code formatting
- React best practices

**Run checks:**

```bash
# Lint JavaScript
npm run lint-js

# Auto-fix JavaScript issues
npm run lint-js:fix

# Lint CSS
npm run lint-css

# Auto-fix CSS issues
npm run lint-css:fix
```

### Code Quality Tools

| Tool | Purpose | Command |
|------|---------|---------|
| **PHPCS** | PHP code style | `composer run lint` |
| **PHPCBF** | Auto-fix PHP style | `composer run format` |
| **PHPStan** | Static analysis (Level 8) | `composer run phpstan` |
| **PHP Insights** | Code quality insights | `composer run insights` |
| **ESLint** | JavaScript linting | `npm run lint-js` |
| **Prettier** | Code formatting | `npm run pretty` |

**For complete coding standards, see [docs/CODING-STANDARDS.md](docs/CODING-STANDARDS.md).**

---

## Pull Request Process

### Before Submitting

1. **Sync with upstream**

```bash
git fetch upstream
git rebase upstream/main
```

2. **Run all quality checks**

```bash
# PHP checks
composer run lint
composer run phpstan

# JavaScript checks
npm run lint-js
npm run lint-css

# Or run everything
npm run scanner
```

3. **Test your changes**

- Manual testing in WordPress 6.7+
- Test in multiple browsers (if frontend change)
- Test with PHP 8.0, 8.1, 8.2, 8.3
- Verify no JavaScript console errors
- Check accessibility (WCAG 2.1 AA)

4. **Update documentation**

- Update [CHANGELOG.md](CHANGELOG.md) under `[Unreleased]`
- Update relevant docs in [docs/](docs/) directory
- Add PHPDoc/JSDoc comments to new code
- Update [docs/HOOKS-REFERENCE.md](docs/HOOKS-REFERENCE.md) if adding hooks

### Submitting Pull Request

1. **Push to your fork**

```bash
git push origin your-branch-name
```

2. **Open Pull Request**

- Go to https://github.com/brainstormforce/surecookie/compare
- Select your fork and branch
- Click "Create Pull Request"

3. **Fill out PR template**

Replace `[BSF-PR-SUMMARY]` with detailed description:

```markdown
## Summary

Brief description of changes (1-2 sentences).

## Changes

- Added X feature
- Fixed Y bug
- Updated Z documentation

## Testing

- [ ] Tested in WordPress 6.7+
- [ ] Tested in PHP 8.0+
- [ ] All quality checks pass
- [ ] No console errors
- [ ] Documentation updated

## Related Issues

Closes #123
Fixes #456

## Screenshots (if UI change)

Before:
![Before Screenshot](url)

After:
![After Screenshot](url)
```

4. **Respond to review feedback**

- Address all review comments
- Push additional commits to the same branch
- Re-request review when ready

### Continuous Integration

Your PR will automatically run these checks:

- ✅ **PHPStan** - Static analysis must pass
- ✅ **PHPCS** - Code style must comply
- ✅ **ESLint** - JavaScript linting must pass
- ✅ **PR Title Check** - Must follow conventional commits format
- ✅ **Code Reviewer** - Automated code review

**All checks must pass before merge.**

**CI Workflows:** [.github/workflows/](.github/workflows/)

---

## Testing

### Manual Testing

**Currently, SureCookie has no automated tests** (noted in [CHANGELOG.md](CHANGELOG.md#known-issues)). All testing is manual.

**Manual testing checklist:**

#### Plugin Activation/Deactivation
- [ ] Plugin activates without errors
- [ ] Plugin deactivates cleanly
- [ ] Database tables created on activation
- [ ] Settings preserved after deactivation
- [ ] No PHP errors in error log

#### Settings
- [ ] Settings save correctly
- [ ] Default values load correctly
- [ ] Validation works (invalid data rejected)
- [ ] Settings persist across page refreshes

#### Cookie Banner
- [ ] Banner displays on frontend
- [ ] Accept button works
- [ ] Reject button works
- [ ] Cookie preference saved
- [ ] Banner doesn't reappear after consent

#### Consent Logging
- [ ] Consent logged to database
- [ ] IP address captured correctly
- [ ] User agent recorded
- [ ] Geo-location works (if enabled)
- [ ] Logs viewable in admin dashboard

#### Script Blocking
- [ ] Scripts blocked before consent
- [ ] Scripts unblocked after consent
- [ ] Category-specific blocking works

#### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

#### Accessibility
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Color contrast passes WCAG 2.1 AA
- [ ] Focus indicators visible

### Future: Automated Tests

**Planned testing infrastructure** (not yet implemented):

- **PHPUnit** - PHP unit tests
- **Jest** - JavaScript unit tests
- **Playwright** - End-to-end tests

**For testing guidelines, see [docs/TESTING.md](docs/TESTING.md)** (when available).

---

## Documentation

### Documentation Standards

- Use **Markdown** for all documentation
- Follow **CommonMark specification**
- Include **table of contents** for long docs
- Use **code fences** with language identifiers
- Add **examples** for complex concepts
- Link to related documentation

### When to Update Documentation

| Change Type | Required Documentation Updates |
|-------------|--------------------------------|
| **New Feature** | CHANGELOG.md, HOW-TO-GUIDES.md, docs in code |
| **New Hook** | HOOKS-REFERENCE.md, CHANGELOG.md |
| **New REST API Endpoint** | docs/API-REFERENCE.md (when available) |
| **Breaking Change** | CHANGELOG.md, GETTING-STARTED.md, migration guide |
| **Bug Fix** | CHANGELOG.md only |
| **Security Fix** | SECURITY.md, CHANGELOG.md |
| **Deprecation** | CHANGELOG.md, deprecation notice in code |

### Documentation Files

| File | Purpose |
|------|---------|
| [CLAUDE.md](CLAUDE.md) | AI agent quick reference |
| [README.md](README.md) | Plugin overview |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [SECURITY.md](SECURITY.md) | Security policy |
| [CONTRIBUTING.md](CONTRIBUTING.md) | This file |
| [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md) | Developer onboarding |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Technical architecture |
| [docs/CODING-STANDARDS.md](docs/CODING-STANDARDS.md) | Code style guide |
| [docs/HOOKS-REFERENCE.md](docs/HOOKS-REFERENCE.md) | WordPress hooks |
| [docs/HOW-TO-GUIDES.md](docs/HOW-TO-GUIDES.md) | Step-by-step recipes |
| [docs/DATABASE-SCHEMA.md](docs/DATABASE-SCHEMA.md) | Data model |
| [docs/FRONTEND-GUIDE.md](docs/FRONTEND-GUIDE.md) | React/webpack guide |

---

## Issue Guidelines

### Creating Good Issues

**Bug Reports:**

```markdown
## Description

Clear description of the bug.

## Steps to Reproduce

1. Go to...
2. Click on...
3. See error

## Expected Behavior

What should happen.

## Actual Behavior

What actually happens.

## Environment

- WordPress Version: 6.7
- PHP Version: 8.0.30
- SureCookie Version: 0.0.1
- Browser: Chrome 120

## Screenshots

[Attach screenshots if applicable]

## Error Logs

```
[Paste relevant error logs]
```
```

**Feature Requests:**

```markdown
## Feature Description

Brief overview of the feature.

## Use Case

Why is this feature needed? What problem does it solve?

## Proposed Solution

How should this feature work?

## Alternatives Considered

Other approaches you've thought about.

## Additional Context

Mockups, examples, references.
```

### Issue Labels

| Label | Description |
|-------|-------------|
| `bug` | Something isn't working |
| `enhancement` | New feature or request |
| `documentation` | Documentation improvements |
| `good first issue` | Good for newcomers |
| `help wanted` | Extra attention needed |
| `question` | Further information requested |
| `wontfix` | This will not be worked on |
| `duplicate` | Duplicate of another issue |
| `invalid` | Invalid issue |

---

## Community

### Getting Help

- **GitHub Issues:** https://github.com/brainstormforce/surecookie/issues
- **WordPress.org Forums:** (when plugin is published)
- **Documentation:** [docs/](docs/) directory

### Communication Channels

- **GitHub Discussions:** (when enabled)
- **Email:** support@brainstormforce.com

### Response Times

We aim to respond to:

- **Security vulnerabilities:** Within 48 hours
- **Bug reports:** Within 5 business days
- **Feature requests:** Within 7 business days
- **Pull requests:** Within 10 business days

**Note:** These are target response times. Actual times may vary depending on maintainer availability.

---

## Recognition

### Contributors

All contributors will be:

- Listed in [CHANGELOG.md](CHANGELOG.md) for their contributions
- Credited in release notes
- Mentioned in GitHub releases

### Types of Contributions

We value all forms of contribution:

- 💻 **Code** - Features, bug fixes, refactoring
- 📝 **Documentation** - Guides, tutorials, corrections
- 🐛 **Bug Reports** - Detailed reports help us fix issues
- 💡 **Ideas** - Feature requests and suggestions
- 🎨 **Design** - UI/UX improvements
- 🌍 **Translations** - Helping make SureCookie multilingual
- 💬 **Community Support** - Helping other users

---

## Questions?

If you have questions about contributing, please:

1. Check the [docs/](docs/) directory
2. Search [existing issues](https://github.com/brainstormforce/surecookie/issues)
3. Open a [new issue](https://github.com/brainstormforce/surecookie/issues/new) with the `question` label
4. Email support@brainstormforce.com

---

## License

By contributing to SureCookie, you agree that your contributions will be licensed under the same license as the project: **GPL-2.0-or-later**.

See [LICENSE](LICENSE) file for details.

---

**Thank you for contributing to SureCookie! 🎉**

**Last Updated:** 2026-02-06
**Version:** 0.0.1
