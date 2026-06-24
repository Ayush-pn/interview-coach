# AI Interview Coach SaaS Platform

A production-ready full-stack AI-powered Mock Interview platform built using React, TypeScript, Tailwind CSS, FastAPI, SQLite, and local open-source models via Ollama.

## 🚀 Live Demo Link
* **Production Frontend**: [https://frontend-rho-orpin-57.vercel.app](https://frontend-rho-orpin-57.vercel.app)

---

## 🛠️ Technology Stack
* **Frontend**: React (Vite), TypeScript, Tailwind CSS, React Router, Recharts, Framer Motion, React Hook Form, Zod.
* **Backend**: FastAPI, SQLAlchemy, SQLite, Pydantic, Python-jose (JWT Auth), PyPDF & Python-docx (Resume parsing).
* **AI Models**: Ollama Integration (Llama 3.1, Mistral, Gemma, Phi-3) with a smart simulated offline fallback engine.

---

## ⚙️ Features
1. **Premium Dark SaaS UI**: Dynamic dashboards, glassmorphic styles, and charts tracking score progress and category trends.
2. **Mock Interview Arena**: Customize role, type (HR, Technical, Behavioral, Aptitude, System Design), and difficulty. Speaks questions aloud (Text-to-Speech) and records candidate responses (Speech-to-Text).
3. **ATS Resume Auditor**: Upload PDF/DOCX resumes, get ATS score, list of missing keywords, and detailed paragraph-by-paragraph rewrites.
4. **Vocal & Text Interaction**: Voice recordings and webcam preview simulation toggles.
5. **Secure Authentication**: JWT token access, refresh token flows, and profile preferences updates.

---

## 📦 How to Run Locally

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- (Optional) [Ollama](https://ollama.com/) running locally with Llama 3.1 or Mistral.

### Steps
1. **Clone & Install**:
   ```bash
   cd interview-coach
   npm run install-all
   ```
2. **Start Dev Servers (Frontend + Backend)**:
   ```bash
   npm run dev
   ```
   * Frontend runs at [http://localhost:5173](http://localhost:5173)
   * FastAPI API Docs at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
