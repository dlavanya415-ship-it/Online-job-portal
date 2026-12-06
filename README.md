# HireFlow — Online Job Portal

A modern, responsive online job portal connecting job seekers with employers. Built with a clean editorial-tech aesthetic featuring a warm alabaster canvas (`#FAF8F5`), crisp white cards (`#FFFFFF`), deep charcoal text (`#1C1917`), and forest teal accents (`#0F766E`).

---

## Key Features

### Navigation & Home Page
- **Top Navbar:** Quick access to **Find Jobs**, **Companies**, **Salaries**, **Post a Job**, notifications, and account controls.
- **Hero Search:** Search by job title, keywords, or company alongside location or **Remote**, with popular search pills.
- **Categories & Highlights:** Browse 8 job categories, 6 featured job listings, and top hiring companies.

### Job Search & Listings (`/jobs`)
- **Filters:** Filter by job type (**Full-time**, **Part-time**, **Contract**, **Internship**), work mode (**Remote**, **Hybrid**, **On-site**), experience level, salary range, and posting date.
- **Split-Pane View:** Sort results, manage active filter chips, and preview full job details side-by-side on desktop.

### Job Details & Quick Apply (`/jobs/:id`)
- **Role Overview:** View responsibilities, qualifications, benefits, and company details.
- **Quick Apply Modal:** Submit applications with resume selection/upload, cover note, and portfolio or LinkedIn links.

### Candidate Dashboard (`/dashboard/candidate`)
- **Summary Metrics:** Track applications sent, interviews scheduled, saved jobs, and profile completeness.
- **Application Status:** Monitor application stages (**Applied**, **Under Review**, **Interview**, **Offer**, **Rejected**).
- **Profile & Resume:** Update skills, experience, education, and default resume files.

### Employer Dashboard (`/dashboard/employer`)
- **Post a Job:** Create new job listings with role details, compensation, requirements, screening questions, and a live preview.
- **Manage Listings:** Toggle listing status (**Active**, **Paused**, **Closed**), edit posts, and review applicant counts.
- **Candidate Pipeline:** Filter applicants, view resumes, and update candidate stages (**Shortlisted**, **Interview**, **Rejected**).

---

## Included Sample Data & UX
- Pre-loaded with sample jobs, companies, and applications so search, filtering, bookmarking, applying, and job posting work out of the box.
- Responsive layout with a mobile slide-over filter drawer.

---

## Getting Started

1. Clone or open the project in your workspace.
2. Install dependencies:
   ```bash
   npm install
