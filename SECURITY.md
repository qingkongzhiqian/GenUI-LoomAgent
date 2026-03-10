# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**Do NOT open a public GitHub issue for security vulnerabilities.**

Instead, please email: **yangning9371@gmail.com**

### What to include

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response timeline

- **Acknowledgment**: within 48 hours
- **Initial assessment**: within 1 week
- **Fix & disclosure**: coordinated with reporter

## Supported Versions

| Version | Supported |
|---------|-----------|
| Latest  | Yes       |

## Best Practices for Users

- Never commit `.env` files or API keys to version control
- Use strong, unique values for `JWT_SECRET` in production
- Keep dependencies up to date
- Run the backend behind a reverse proxy (nginx, Caddy) in production
- Restrict CORS origins to your actual frontend domain
