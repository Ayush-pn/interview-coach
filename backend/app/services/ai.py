import json
import requests
from typing import Dict, Any, List
from app.core.config import settings

class AIService:
    @staticmethod
    def get_ollama_payload(prompt: str, model: str, format_json: bool = True) -> Dict[str, Any]:
        payload = {
            "model": model,
            "prompt": prompt,
            "stream": False,
        }
        if format_json:
            payload["format"] = "json"
        return payload

    @classmethod
    def call_ollama(cls, prompt: str, model: str, format_json: bool = True) -> Optional[str]:
        """Calls local Ollama server and falls back to None if offline/unreachable."""
        try:
            url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/generate"
            payload = cls.get_ollama_payload(prompt, model, format_json)
            response = requests.post(url, json=payload, timeout=12)
            if response.status_code == 200:
                data = response.json()
                return data.get("response", "")
        except Exception as e:
            print(f"Ollama call failed or timed out: {e}. Falling back to Smart Simulator.")
        return None

    @classmethod
    def generate_questions(cls, role: str, category: str, difficulty: str, count: int = 5, model: str = "llama3.1") -> List[str]:
        prompt = f"""
        Generate exactly {count} interview questions for a {difficulty} level {role} role.
        The interview category is {category} (e.g. HR, Technical, Behavioral, Aptitude, System Design).
        
        Respond ONLY with a JSON array of strings containing the questions. Do not write any conversational text before or after the JSON.
        Example output:
        [
          "What is your experience with...",
          "Explain the difference between..."
        ]
        """
        
        ollama_response = cls.call_ollama(prompt, model, format_json=True)
        if ollama_response:
            try:
                questions = json.loads(ollama_response)
                if isinstance(questions, list) and len(questions) > 0:
                    return [str(q) for q in questions]
            except Exception as e:
                print(f"Failed to parse Ollama question generator response: {e}")
        
        # Smart Fallback Engine
        return cls._get_simulated_questions(role, category, difficulty, count)

    @classmethod
    def evaluate_answer(cls, question: str, answer: str, role: str, category: str, difficulty: str, model: str = "llama3.1") -> Dict[str, Any]:
        prompt = f"""
        Analyze this interview answer.
        Question: "{question}"
        User Answer: "{answer}"
        Role: "{role}"
        Category: "{category}"
        Difficulty: "{difficulty}"
        
        Evaluate the answer and return a JSON object with this exact format:
        {{
          "technical_score": <int between 1 and 10>,
          "communication_score": <int between 1 and 10>,
          "confidence_score": <int between 1 and 10>,
          "overall_score": <int between 1 and 10>,
          "strengths": ["strength 1", "strength 2"],
          "weaknesses": ["weakness 1", "weakness 2"],
          "suggestions": ["suggestion 1", "suggestion 2"]
        }}
        Do not write any introductory or conversational text, return only the JSON.
        """
        
        ollama_response = cls.call_ollama(prompt, model, format_json=True)
        if ollama_response:
            try:
                evaluation = json.loads(ollama_response)
                required_keys = ["technical_score", "communication_score", "confidence_score", "overall_score", "strengths", "weaknesses", "suggestions"]
                if all(k in evaluation for k in required_keys):
                    return evaluation
            except Exception as e:
                print(f"Failed to parse Ollama answer evaluator response: {e}")

        # Smart Fallback Evaluator
        return cls._get_simulated_evaluation(question, answer, role, category, difficulty)

    @classmethod
    def generate_sample_answers(cls, role: str, difficulty: str, questions: List[str], model: str = "llama3.1") -> List[Dict[str, str]]:
        prompt = f"""
        For a {difficulty} level {role} role, review these questions: {json.dumps(questions)}
        Generate a sample ideal answer and one follow-up question for each.
        Return a JSON array of objects with the exact keys:
        [
          {{
            "question": "...",
            "sample_answer": "...",
            "follow_up_question": "..."
          }}
        ]
        Respond only in JSON format.
        """
        ollama_response = cls.call_ollama(prompt, model, format_json=True)
        if ollama_response:
            try:
                results = json.loads(ollama_response)
                if isinstance(results, list) and len(results) > 0:
                    return results
            except Exception as e:
                print(f"Failed to parse sample answers from Ollama: {e}")
                
        # Fallback
        results = []
        for q in questions:
            results.append({
                "question": q,
                "sample_answer": f"This is an exemplary answer demonstrating strong technical mastery, structured using the STAR method for {role}. It touches on scalability, key architectures, and teamwork.",
                "follow_up_question": f"Can you detail a time when you had to make trade-offs implementing that specific solution in {role}?"
            })
        return results

    @classmethod
    def analyze_resume(cls, resume_text: str, role: str, model: str = "llama3.1") -> Dict[str, Any]:
        prompt = f"""
        Analyze this resume text for a target role of {role}.
        Resume content:
        {resume_text[:4000]}
        
        Generate a detailed ATS evaluation and resume improvement feedback in JSON format:
        {{
          "ats_score": <int between 10 and 100>,
          "skills": ["extracted skill 1", "extracted skill 2"],
          "missing_keywords": ["keyword 1", "keyword 2"],
          "weak_sections": ["section name 1", "section name 2"],
          "suggestions": ["improvement tip 1", "improvement tip 2"],
          "improvements": {{
            "summary": "Better professional summary template...",
            "skills": "Recommended skills section structure...",
            "projects": "Suggested project description rewrites using action verbs and metrics..."
          }}
        }}
        Respond only in JSON format.
        """
        ollama_response = cls.call_ollama(prompt, model, format_json=True)
        if ollama_response:
            try:
                analysis = json.loads(ollama_response)
                required_keys = ["ats_score", "skills", "missing_keywords", "weak_sections", "suggestions", "improvements"]
                if all(k in analysis for k in required_keys):
                    return analysis
            except Exception as e:
                print(f"Failed to parse Ollama resume analysis response: {e}")
                
        # Smart Fallback Resume Analyzer
        return cls._get_simulated_resume_analysis(resume_text, role)

    # --- SIMULATOR / FALLBACK LOGIC ---
    
    @staticmethod
    def _get_simulated_questions(role: str, category: str, difficulty: str, count: int) -> List[str]:
        # Simple local question bank based on role and category
        questions_bank = {
            "Frontend Developer": {
                "Technical": [
                    "How does React's virtual DOM reconciliation work, and what are the performance implications of key props?",
                    "Explain CSS specificity and how you would manage styles in a large-scale application.",
                    "Describe your experience with state management tools like Redux, Zustand, or Context API. When do you use what?",
                    "What is Event Delegation in JavaScript, and why is it useful?",
                    "What are the benefits of Server-Side Rendering (SSR) in React compared to Client-Side Rendering (CSR)?"
                ],
                "Behavioral": [
                    "Describe a time you disagreed with a UX designer. How did you resolve it?",
                    "Tell me about a challenging front-end bug you fixed. What was your debugging workflow?",
                    "How do you stay up-to-date with fast-moving web standards and frameworks?",
                    "Tell me about a time you had to optimize page load speeds under a tight deadline.",
                    "Describe a situation where you had to explain a complex technical frontend concept to a non-technical stakeholder."
                ],
                "System Design": [
                    "How would you design a highly performant image gallery with infinite scrolling?",
                    "Design a collaborative rich-text editor (like Google Docs) from a front-end perspective.",
                    "How would you design an analytics SDK that tracks user clicks without degrading app performance?",
                    "Design a front-end micro-frontend architecture for an e-commerce platform.",
                    "How would you structure a scalable component library for a multi-brand enterprise?"
                ]
            },
            "Backend Developer": {
                "Technical": [
                    "How do you handle database migrations in a production database with zero downtime?",
                    "Explain the difference between optimistic and pessimistic locking in database transactions.",
                    "What are the trade-offs of microservices versus monolithic architectures?",
                    "How does connection pooling improve application performance, and how do you configure it?",
                    "Describe how JWT tokens work and how you would implement secure token revocation."
                ],
                "Behavioral": [
                    "Tell me about a time you had to debug a database CPU spike in production.",
                    "Describe a situation where you disagreed with another backend engineer on a database design.",
                    "Tell me about a time you worked on a project with vague requirements. How did you proceed?",
                    "Describe a time you mentored a junior engineer. What was your approach?",
                    "Tell me about a time you made an architectural mistake. What did you learn?"
                ],
                "System Design": [
                    "Design a URL shortening service like Bit.ly.",
                    "Design a high-volume notification system that handles push, email, and SMS with retry logic.",
                    "Design a real-time leaderboard for a gaming platform with millions of active users.",
                    "How would you design a distributed rate limiter for public APIs?",
                    "Design a distributed cash-flow system that guarantees consistency across multiple payment gateways."
                ]
            },
            "Full Stack Developer": {
                "Technical": [
                    "Explain how you would secure a web application end-to-end, from the browser to the database.",
                    "How does WebSockets work, and how does it compare to Server-Sent Events (SSE)?",
                    "Describe the process of optimizing database queries and front-end bundle size simultaneously.",
                    "How would you implement OAuth2 login flow using React and a FastAPI/Node backend?",
                    "What is CORS, why does it occur, and how do you configure it properly on both sides?"
                ],
                "Behavioral": [
                    "Describe a project where you had to work across the full stack. What challenges did you face?",
                    "Tell me about a time you had to balance feature speed versus code quality.",
                    "Describe a time when you worked on a system where frontend and backend versions got out of sync.",
                    "Tell me about a time you resolved a performance bottleneck that spanned both client and server.",
                    "How do you decide whether to process logic on the frontend or backend?"
                ],
                "System Design": [
                    "Design an e-commerce checkout flow, handling shopping carts, stock levels, and payments.",
                    "Design a chat application like Slack, including channels, messages, and active user statuses.",
                    "Design a streaming platform like Netflix, handling video uploads, transcoding, and low-latency playbacks.",
                    "Design a real-time collaborative whiteboarding application.",
                    "Design an automated build and deployment platform like Vercel."
                ]
            }
        }
        
        # Default fallback categories
        default_questions = [
            "Tell me about yourself and your background relative to this role.",
            "Describe a time you faced a difficult technical challenge. How did you resolve it?",
            "How do you handle working under tight deadlines and managing project priorities?",
            "What is your approach to testing your code, and how do you ensure software quality?",
            "Where do you see yourself in five years, and what skills are you looking to develop next?"
        ]
        
        role_questions = questions_bank.get(role, questions_bank.get("Frontend Developer"))
        selected = role_questions.get(category, role_questions.get("Behavioral", default_questions))
        
        # Ensure we return the requested count, duplicating or cycling if necessary
        result = []
        for i in range(count):
            result.append(selected[i % len(selected)])
        return result

    @staticmethod
    def _get_simulated_evaluation(question: str, answer: str, role: str, category: str, difficulty: str) -> Dict[str, Any]:
        # Create an intelligent analysis of the response length and key terms
        answer_len = len(answer)
        words = answer.lower().split()
        word_count = len(words)
        
        # Communication scoring based on word count
        if word_count < 10:
            comm_score = 3
            comm_suggestion = "Your answer is extremely brief. Try expanding it using the STAR (Situation, Task, Action, Result) method to provide context."
        elif word_count < 40:
            comm_score = 6
            comm_suggestion = "Good start, but your response lacks depth. Describe specific actions you took and the measurable outcomes."
        else:
            comm_score = 8
            comm_suggestion = "Excellent elaboration. Your explanation is structured well and offers solid details."
            
        # Technical scoring based on technical keywords matching the role
        keywords = {
            "frontend": ["react", "vue", "javascript", "css", "html", "dom", "component", "state", "effect", "render", "hook", "performance", "api", "bundle", "async"],
            "backend": ["database", "sql", "migration", "cache", "redis", "lock", "transaction", "scale", "microservice", "api", "security", "token", "auth", "query", "optimize"],
            "full stack": ["react", "database", "api", "deploy", "server", "client", "cors", "jwt", "route", "websocket", "state", "middleware", "security"],
            "system design": ["scale", "cache", "load balancer", "database", "sharding", "replica", "cdn", "latency", "dns", "partition", "consistency", "availability"]
        }
        
        role_lower = role.lower()
        matched_keywords = []
        target_keys = keywords.get("system design" if "design" in category.lower() else ("frontend" if "frontend" in role_lower else ("backend" if "backend" in role_lower else "full stack")))
        
        for kw in target_keys:
            if kw in words:
                matched_keywords.append(kw)
                
        tech_hits = len(matched_keywords)
        if tech_hits == 0:
            tech_score = 4
            tech_suggestion = "Incorporate more industry-standard terminology and structural keywords matching your domain to sound authoritative."
        elif tech_hits < 3:
            tech_score = 7
            tech_suggestion = f"Great start. Try highlighting specific tools and concepts like {', '.join([k for k in target_keys if k not in matched_keywords][:2])} to reinforce your technical knowledge."
        else:
            tech_score = 9
            tech_suggestion = "Strong application of technical concepts and appropriate terminology. Very clear."
            
        # Confidence score based on filler words
        fillers = ["um", "uh", "like", "actually", "basically", "sort of", "maybe", "probably"]
        filler_count = sum(words.count(f) for f in fillers)
        
        if filler_count > 4:
            conf_score = 5
            conf_suggestion = "Reduce the use of filler words (like, um, basically). Pausing briefly is better than filling the silence."
        else:
            conf_score = 8
            conf_suggestion = "Your tone is direct and structured, suggesting professional confidence in your experience."
            
        overall_score = round((tech_score + comm_score + conf_score) / 3)
        
        strengths = [
            f"Demonstrates knowledge of {matched_keywords[0]} and {matched_keywords[1]}" if len(matched_keywords) >= 2 else "Clear and polite intro to response structure.",
            "Answers the prompt directly and keeps the context clear."
        ]
        
        weaknesses = []
        if word_count < 30:
            weaknesses.append("Lack of detailed concrete examples.")
        if filler_count > 3:
            weaknesses.append("High usage of filler words reflecting slight hesitation.")
        if len(matched_keywords) < 2:
            weaknesses.append("Limited usage of technical concepts relative to the role requirements.")
            
        if not weaknesses:
            weaknesses.append("Could benefit from adding more quantifiable business results (e.g. percentages or loading time drops).")
            
        suggestions = [comm_suggestion, tech_suggestion, conf_suggestion]
        
        return {
            "technical_score": tech_score,
            "communication_score": comm_score,
            "confidence_score": conf_score,
            "overall_score": overall_score,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "suggestions": suggestions
        }

    @staticmethod
    def _get_simulated_resume_analysis(resume_text: str, role: str) -> Dict[str, Any]:
        text_lower = resume_text.lower()
        
        # Calculate simulated ATS score based on basic checks
        has_projects = "project" in text_lower
        has_education = "education" in text_lower or "university" in text_lower or "college" in text_lower
        has_skills = "skill" in text_lower or "technologies" in text_lower
        has_experience = "experience" in text_lower or "work" in text_lower or "employment" in text_lower
        
        base_score = 50
        if has_projects: base_score += 10
        if has_education: base_score += 10
        if has_skills: base_score += 15
        if has_experience: base_score += 15
        
        # Add variability
        ats_score = min(max(base_score, 35), 95)
        
        # Extracted Skills fallback
        keywords_pool = ["React", "TypeScript", "Python", "JavaScript", "SQL", "Node.js", "Docker", "Git", "AWS", "FastAPI", "Express", "HTML/CSS", "NoSQL", "Redux", "CI/CD"]
        skills = [kw for kw in keywords_pool if kw.lower() in text_lower]
        if not skills:
            skills = ["React", "JavaScript", "HTML/CSS", "Git"] # defaults
            
        missing_pool = {
            "Frontend Developer": ["Zustand", "Tailwind CSS", "Next.js", "Webpack", "Unit Testing", "Jest", "TypeScript"],
            "Backend Developer": ["PostgreSQL", "Docker", "Redis", "FastAPI", "gRPC", "Kubernetes", "CI/CD"],
            "Full Stack Developer": ["Docker", "TypeScript", "PostgreSQL", "AWS", "Tailwind CSS", "Redis"]
        }
        
        missing_keywords = [kw for kw in missing_pool.get(role, missing_pool["Full Stack Developer"]) if kw.lower() not in text_lower]
        
        weak_sections = []
        if not has_projects: weak_sections.append("Projects Section (Missing entirely)")
        if not has_experience: weak_sections.append("Professional Experience (Vague or missing)")
        if len(resume_text) < 500: weak_sections.append("Overall Content Density (Too short)")
        
        if not weak_sections:
            weak_sections.append("Project Descriptions (Needs more metrics/KPIs)")
            
        suggestions = [
            "Use the X-Y-Z formula for project bullet points: Accomplished [X] as measured by [Y], by doing [Z].",
            f"Add missing industry standard keywords such as {', '.join(missing_keywords[:3])} to bypass resume filters.",
            "Shorten your introduction summary to a punchy 3-sentence elevator pitch."
        ]
        
        improvements = {
            "summary": "Dynamic and result-oriented software developer with expertise in designing and maintaining web systems. Proven track record of improving site speed by 25% and leading cross-functional teams.",
            "skills": f"Languages: TypeScript, JavaScript, Python\nFrameworks: React, FastAPI, Tailwind CSS\nDatabases: PostgreSQL, Redis\nTools & DevOps: Git, Docker, AWS",
            "projects": "• Refactored the core dashboard using React and TypeScript, boosting initial page speed by 40% and enhancing SEO scores.\n• Engineered backend API endpoints with FastAPI and SQLAlchemy, integrating PostgreSQL database and increasing throughput by 30%."
        }
        
        return {
            "ats_score": ats_score,
            "skills": skills,
            "missing_keywords": missing_keywords,
            "weak_sections": weak_sections,
            "suggestions": suggestions,
            "improvements": improvements
        }
