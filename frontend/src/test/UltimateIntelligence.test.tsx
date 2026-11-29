import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { clearStoredWorkspaceToken } from '../services/apiClient';
import type { AnalysisDetail, AssistantResponse } from '../types/api';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearStoredWorkspaceToken();
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Phase 14 Ultimate ATS Dashboard, Audit Findings & Grounded Assistant UI', () => {
  it('renders Structure Score, calibrated confidence status, audit findings filters, skill proof audit, and grounded assistant citations', async () => {
    const analysis: AnalysisDetail = {
      analysis_id: 'ult-analysis-1',
      resume_id: 'res-ult-1',
      version_id: 'ver-ult-1',
      resume_title: 'Student Engineering Resume',
      version_number: 1,
      job_role_title: 'AI Engineer',
      experience_track: 'student_fresher',
      quality_score: 91,
      ats_estimate: 92,
      structure_score: 89,
      structure_breakdown: {
        recognized_sections: ['summary', 'education', 'skills', 'projects', 'research'],
        missing_core_sections: [],
        heading_clarity_score: 35,
        section_completeness_score: 40,
        chronology_and_length_score: 14,
        notes: ['Research section recognized.'],
      },
      extraction_confidence: 0.95,
      extraction_confidence_status: 'HIGH CONFIDENCE',
      confidence_signals: {
        text_coverage: 0.96,
        encoding_health: 0.98,
        field_consistency: 0.8,
      },
      has_job_match: true,
      skill_match_pct: 48,
      quality_breakdown: {
        structure: { score: 20, max_score: 20, deductions: [], strengths: ['Clear sections.'] },
        skills: { score: 20, max_score: 20, deductions: [], strengths: ['Strong technical stack.'] },
        education: { score: 15, max_score: 15, deductions: [], strengths: ['Degree present.'] },
        projects: { score: 15, max_score: 15, deductions: [], strengths: ['3 verified projects.'] },
        contact: { score: 10, max_score: 10, deductions: [], strengths: ['Links detected.'] },
        completeness: { score: 11, max_score: 20, deductions: ['No internship section detected.'], strengths: [] },
      },
      ats_breakdown: {
        parseability_score: 28,
        headings_score: 16,
        skill_density_score: 33,
        readability_score: 15,
        notes: ['Parseability index: 95% clean text extraction.'],
      },
      skill_matches: [
        {
          skill_name: 'Python',
          canonical_key: 'python',
          category: 'language',
          requirement_level: 'mandatory',
          match_status: 'matched',
          evidence_section: 'skills',
          evidence_snippet: 'Python, Git',
          learning_priority: null,
          status_note: "Matched 'Python'.",
        },
        {
          skill_name: 'Docker',
          canonical_key: 'docker',
          category: 'cloud',
          requirement_level: 'mandatory',
          match_status: 'missing',
          evidence_section: null,
          evidence_snippet: null,
          learning_priority: 1,
          status_note: 'Not found in extracted resume text.',
        },
      ],
      recommendations: [
        {
          id: 'rec-1',
          priority: 'high',
          category: 'Factual Consistency',
          issue: 'Conflicting GPA / CGPA Values Across Sections',
          evidence: '9.73/10 vs 9.34/10',
          why_it_matters: 'Conflicting academic figures reduce trust.',
          suggested_improvement: 'Reconcile CGPA values across Summary and Education.',
          example_rewrite: null,
        },
      ],
      findings: [
        {
          issue_id: 'CONFLICTING_GPA_VALUES',
          category: 'factual_consistency',
          severity: 'critical',
          finding_label: 'Conflicting GPA / CGPA Values Across Sections',
          affected_section: 'summary & education',
          evidence_text: 'CGPA 9.73/10 vs CGPA 9.34/10',
          detection_method: 'cross_section_comparison',
          explanation: 'Summary and Education report different CGPA numbers.',
          suggested_improvement: 'Align both sections to your official transcript.',
          expected_benefit: 'Prevents recruiter confusion.',
          confidence: 0.97,
          false_positive_risk: 'low',
          safe_auto_fix: false,
        },
        {
          issue_id: 'OBJECTIVE_SPELLING_ERROR',
          category: 'writing_formatting',
          severity: 'medium',
          finding_label: 'Verified Spelling Error Detected',
          affected_section: 'research',
          evidence_text: "Found 'Techinal' -> 'technical'",
          detection_method: 'deterministic_regex',
          explanation: 'Misspelled word in Research section.',
          suggested_improvement: "Replace 'Techinal' with 'technical'.",
          expected_benefit: 'Clean proofreading.',
          confidence: 0.98,
          false_positive_risk: 'low',
          safe_auto_fix: true,
        },
      ],
      positive_validations: ['Clean UTF-8 text extraction with zero replacement-character glyph corruption.'],
      skill_evidence_summary: {
        total_unique_skills: 4,
        has_skills_section: true,
        demonstrated_skills: ['Python', 'React', 'Node.js'],
        listed_only_skills: ['Vercel'],
        demonstrated_not_listed: ['React', 'Node.js'],
        items: [],
      },
      job_match_breakdown: {
        weighted_match_pct: 48,
        mandatory_matched_count: 1,
        mandatory_total_count: 2,
        mandatory_gaps_count: 1,
        mandatory_skill_gaps: ['Docker'],
        preferred_matched_count: 0,
        preferred_total_count: 0,
        synonym_matched_count: 0,
        mandatory_eligibility_status: 'GAPS_DETECTED',
        required_experience_years: null,
        education_requirements: [],
        experience_gap_note: null,
      },
      rule_set_version: 'ResumeIQ-ATS-KB-2026.1',
      engine_version: 'ResumeIQ-Intelligence-2.0',
      created_at: '2026-11-29T00:00:00Z',
    };

    const assistantReply: AssistantResponse = {
      analysis_id: 'ult-analysis-1',
      answer: '1. [CRITICAL] Conflicting GPA / CGPA Values Across Sections: Align both sections to your official transcript.',
      evidence_used: ['[CONFLICTING_GPA_VALUES] CGPA 9.73/10 vs CGPA 9.34/10'],
      cited_rules: [
        {
          rule_id: 'ATS-EDU-001',
          title: 'Academic credentials must remain internally consistent...',
          category: 'EDUCATION_AND_CREDENTIAL_FIELDS',
          confidence_tier: 'VERIFIED',
        },
      ],
      suggested_prompts: ['What critical issues or contradictions should I fix first?'],
      grounding_notice: 'Grounded exclusively in your persisted ResumeIQ analysis record.',
    };

    let capturedQuestion = '';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = (init?.method || 'GET').toUpperCase();
        if (url.endsWith('/workspaces/session') && method === 'POST') {
          return jsonResponse({ workspace_id: 'ws-u', token: 'tok-u', expires_at: '2026-12-29T00:00:00Z' }, 201);
        }
        if (url.endsWith('/workspaces/current')) {
          return jsonResponse({
            workspace_id: 'ws-u',
            created_at: '2026-11-29T00:00:00Z',
            last_seen_at: '2026-11-29T00:00:00Z',
            expires_at: '2026-12-29T00:00:00Z',
          });
        }
        if (url.endsWith('/job-roles')) return jsonResponse({ roles: [] });
        if (url.endsWith('/resumes')) return jsonResponse({ resumes: [] });
        if (url.endsWith('/analyses/ult-analysis-1') && method === 'GET') {
          return jsonResponse(analysis);
        }
        if (url.endsWith('/analyses/ult-analysis-1/assistant') && method === 'POST') {
          const parsed = JSON.parse(String(init?.body || '{}')) as { question?: string };
          capturedQuestion = parsed.question || '';
          return jsonResponse(assistantReply);
        }
        return jsonResponse({}, 404);
      }),
    );

    render(
      <MemoryRouter initialEntries={['/results/ult-analysis-1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    // Score Strip + Structure + Confidence + Mandatory Gate
    expect(await screen.findByText('91')).toBeInTheDocument();
    expect(screen.getByText('89')).toBeInTheDocument();
    expect(screen.getByText('92')).toBeInTheDocument();
    expect(screen.getByText('95%')).toBeInTheDocument();
    expect(screen.getByText('HIGH CONFIDENCE')).toBeInTheDocument();
    expect(screen.getByText('GAPS_DETECTED')).toBeInTheDocument();

    // Consistency, Date & Writing Audit filters
    expect(screen.getByText(/Consistency, Date & Writing Audit/i)).toBeInTheDocument();
    expect(screen.getByText('Verified Spelling Error Detected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Critical \/ High \(1\)/i }));
    expect(screen.queryByText('Verified Spelling Error Detected')).not.toBeInTheDocument();
    expect(screen.getByText(/CGPA 9\.73\/10 vs CGPA 9\.34\/10/i)).toBeInTheDocument();

    // Skill Proof & Listing Audit
    expect(screen.getByText(/Skill Proof & Listing Audit/i)).toBeInTheDocument();
    expect(screen.getByText(/React, Node\.js — consider listing explicitly/i)).toBeInTheDocument();

    // Grounded Analysis Assistant interaction
    const input = screen.getByLabelText(/Ask a question about this resume evaluation/i);
    fireEvent.change(input, { target: { value: 'What critical issues should I fix first?' } });
    fireEvent.click(screen.getByRole('button', { name: /Ask Assistant/i }));

    await waitFor(() => expect(capturedQuestion).toBe('What critical issues should I fix first?'));
    expect(await screen.findByText(/ATS-EDU-001/i)).toBeInTheDocument();
    expect(screen.getByText(/Grounded exclusively in your persisted ResumeIQ analysis record/i)).toBeInTheDocument();
  });

  it('renders 8 independent dimensions, hybrid metadata, 6 severity filters, location_detail, improved_example, and 6 candidate tracks', async () => {
    const hybridAnalysis: AnalysisDetail = {
      analysis_id: 'hyb-1',
      resume_id: 'res-hyb-1',
      version_id: 'ver-hyb-1',
      resume_title: 'Hybrid Research CV',
      version_number: 1,
      job_role_title: 'AI Engineer',
      experience_track: 'research',
      quality_score: 88,
      ats_estimate: 90,
      structure_score: 92,
      extraction_confidence: 0.96,
      extraction_confidence_status: 'HIGH CONFIDENCE',
      has_job_match: true,
      skill_match_pct: 84,
      quality_breakdown: {
        structure: { score: 19, max_score: 20, deductions: [], strengths: ['Clear headings.'] },
        skills: { score: 18, max_score: 20, deductions: [], strengths: ['Strong technical depth.'] },
        education: { score: 15, max_score: 15, deductions: [], strengths: ['Degree present.'] },
        projects: { score: 14, max_score: 15, deductions: [], strengths: ['Published project.'] },
        contact: { score: 10, max_score: 10, deductions: [], strengths: ['Verified links.'] },
        completeness: { score: 12, max_score: 20, deductions: [], strengths: ['Strong research narrative.'] },
      },
      ats_breakdown: {
        parseability_score: 29,
        headings_score: 18,
        skill_density_score: 29,
        readability_score: 14,
        notes: ['Parseability index: 96% clean text extraction.'],
      },
      independent_scores: {
        quality_score: 88,
        ats_compatibility_score: 90,
        job_match_score: 84,
        technical_skills_score: 86,
        experience_relevance_score: 82,
        education_relevance_score: 94,
        extraction_confidence_pct: 96,
        structure_validation_score: 92,
      },
      hybrid_metadata: {
        semantic_mode: 'tfidf_deterministic_fallback',
        hf_requested: false,
        hf_available: false,
        model_name: 'sublinear-tfidf-cosine-v1',
        semantic_similarity_pct: 79,
        skill_evidence_ratio: 0.85,
        contextual_notes: ['Semantic similarity estimated via deterministic sublinear TF-IDF cosine model.'],
      },
      skill_matches: [],
      recommendations: [],
      findings: [
        {
          issue_id: 'UNQUANTIFIED_PROJECT_IMPACT',
          category: 'writing_formatting',
          severity: 'suggestion',
          finding_label: 'Project Bullet Lacks Quantified Outcome',
          affected_section: 'projects',
          evidence_text: 'Built a semantic search tool for lab papers.',
          detection_method: 'deterministic_regex',
          explanation: 'Adding latency or accuracy benchmarks makes project impact concrete.',
          suggested_improvement: 'Add measured benchmark figures or dataset size.',
          expected_benefit: 'Stronger technical screening signal.',
          confidence: 0.86,
          false_positive_risk: 'low',
          safe_auto_fix: false,
          location_detail: 'Line 14 in Projects',
          improved_example: 'Built a semantic search tool indexing 12,000 papers, cutting query latency by 42%.',
        },
        {
          issue_id: 'VERIFIED_STANDARD_ATS_STRUCTURE',
          category: 'structure_readability',
          severity: 'positive',
          finding_label: 'Standard ATS Section Structure Verified',
          affected_section: 'structure',
          evidence_text: 'Detected education, skills, projects, research.',
          detection_method: 'section_classifier',
          explanation: 'Standard headings map reliably across ATS parsers.',
          suggested_improvement: 'Maintain clear single-column heading hierarchy.',
          expected_benefit: 'Reliable automated section mapping.',
          confidence: 0.99,
          false_positive_risk: 'none',
          safe_auto_fix: false,
        },
      ],
      positive_validations: [],
      rule_set_version: 'ResumeIQ-ATS-KB-2026.1',
      engine_version: 'ResumeIQ-Hybrid-2.1',
      created_at: '2026-11-29T00:00:00Z',
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = (init?.method || 'GET').toUpperCase();
        if (url.endsWith('/workspaces/session') && method === 'POST') {
          return jsonResponse({ workspace_id: 'ws-h', token: 'tok-h', expires_at: '2026-12-29T00:00:00Z' }, 201);
        }
        if (url.endsWith('/workspaces/current')) {
          return jsonResponse({
            workspace_id: 'ws-h',
            created_at: '2026-11-29T00:00:00Z',
            last_seen_at: '2026-11-29T00:00:00Z',
            expires_at: '2026-12-29T00:00:00Z',
          });
        }
        if (url.endsWith('/job-roles')) return jsonResponse({ roles: [] });
        if (url.endsWith('/resumes')) return jsonResponse({ resumes: [] });
        if (url.endsWith('/analyses/hyb-1') && method === 'GET') {
          return jsonResponse(hybridAnalysis);
        }
        return jsonResponse({}, 404);
      }),
    );

    render(
      <MemoryRouter initialEntries={['/results/hyb-1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/8-Dimension Independent Evaluation Profile/i)).toBeInTheDocument();
    expect(screen.getByText('86 / 100')).toBeInTheDocument();
    expect(screen.getByText('82 / 100')).toBeInTheDocument();
    expect(screen.getByText('94 / 100')).toBeInTheDocument();
    expect(screen.getByText(/TF-IDF Cosine \(sublinear-tfidf-cosine-v1\)/i)).toBeInTheDocument();
    expect(screen.getByText('79%')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();

    // Location detail & improved example rendered
    expect(screen.getByText(/Line 14 in Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/cutting query latency by 42%/i)).toBeInTheDocument();

    // Suggestion & Positive severity filters work
    fireEvent.click(screen.getByRole('button', { name: /Suggestion \(1\)/i }));
    expect(screen.getByText('Project Bullet Lacks Quantified Outcome')).toBeInTheDocument();
    expect(screen.queryByText('Standard ATS Section Structure Verified')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Positive \(1\)/i }));
    expect(screen.getByText('Standard ATS Section Structure Verified')).toBeInTheDocument();
    expect(screen.queryByText('Project Bullet Lacks Quantified Outcome')).not.toBeInTheDocument();

    // Open evaluator runner and confirm all 6 candidate tracks are selectable
    fireEvent.click(screen.getByRole('button', { name: /Run New Evaluation/i }));
    const trackSelect = screen.getByLabelText(/Candidate Track/i) as HTMLSelectElement;
    const optionValues = Array.from(trackSelect.options).map((o) => o.value);
    expect(optionValues).toEqual([
      'student_fresher',
      'internship',
      'research',
      'career_change',
      'junior',
      'mid',
    ]);
  });
});
