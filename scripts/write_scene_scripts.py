#!/usr/bin/env python3
"""Generate clean, fast Playwright run-code scripts for ResumeIQ scenes 03-17 (1920x1080 30fps)."""

import os

OUT_DIR = ".playwright-cli/video_audit/scripts"

COMMON_HELPERS = r"""
  const CURSOR_STYLE = {
    cursor: 'pointer',
    duration: 500,
    style: {
      point: 'width: 18px; height: 18px; border-radius: 50%; background: rgba(228, 91, 66, 0.80); border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.22);',
      highlight: 'outline: 2px solid rgba(228, 91, 66, 0.85); outline-offset: 2px; background: rgba(228, 91, 66, 0.06);',
      title: 'display: none',
    },
  };
  await page.screencast.showActions(CURSOR_STYLE);

  const hoverInspect = async (loc, inspectMs = 2400) => {
    try {
      await loc.scrollIntoViewIfNeeded();
      const box = await loc.boundingBox();
      if (!box) {
        await page.waitForTimeout(inspectMs);
        return null;
      }
      const cx = box.x + box.width * 0.5;
      const cy = box.y + box.height * 0.5;
      const span = Math.min(70, Math.max(16, box.width * 0.22));
      await page.mouse.move(cx - span * 0.5, cy, { steps: 14 });
      await page.waitForTimeout(Math.max(400, Math.round(inspectMs * 0.45)));
      await page.mouse.move(cx + span * 0.5, cy, { steps: 14 });
      await page.waitForTimeout(Math.max(400, Math.round(inspectMs * 0.35)));
      return box;
    } catch {
      await page.waitForTimeout(inspectMs);
      return null;
    }
  };

  const sweepPoints = async (pts, pauseEach = 900) => {
    for (const [x, y] of pts) {
      await page.mouse.move(x, y, { steps: 16 });
      await page.waitForTimeout(pauseEach);
    }
  };

  const smoothScroll = async (targetY, durationMs = 1800) => {
    await page.evaluate(({ y, dur }) => new Promise(resolve => {
      const startY = window.scrollY;
      const diff = y - startY;
      const start = performance.now();
      const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        window.scrollTo(0, startY + diff * ease(p));
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    }), { y: targetY, dur: durationMs });
  };
"""

SCENES = {
    # Step 1a (~28s): Landing Hero & Interactive 3D Resume Intelligence Prism
    "scene_01a.js": """async page => {
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1600);
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_01a.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await sweepPoints([[420, 280], [540, 350]], 1400);
  await sweepPoints([[1240, 360], [1480, 330], [1500, 480], [1220, 500], [1360, 410]], 1600);
  await hoverInspect(page.getByRole('link', { name: 'Analyze My Resume' }).first(), 1800);
  await hoverInspect(page.getByRole('link', { name: 'Open Resume Builder' }).first(), 1800);
  await hoverInspect(page.getByText(/Zero Binary Retention/i).first(), 2200);
  await sweepPoints([[1380, 380], [1280, 440]], 1800);
  await page.screencast.stop();
}""",

    # Step 1b (~26s): Methodology & 22-Rule Knowledge Base (/about)
    "scene_01b.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_01b.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const aboutLink = page.getByRole('link', { name: 'Methodology' }).first();
  await hoverInspect(aboutLink, 1400);
  await aboutLink.click();
  await page.waitForURL('**/about**');
  await page.getByRole('heading', { name: /How ResumeIQ Evaluates Resumes/i }).waitFor({ timeout: 10000 });
  await hoverInspect(page.getByText('100-Point Deterministic Quality Weights').first(), 2800);
  await hoverInspect(page.getByText('Privacy, Retention & Deletion Policy').first(), 2800);
  await smoothScroll(460, 1800);
  await hoverInspect(page.getByText('8 Independent Evaluation Dimensions').first(), 2800);
  await hoverInspect(page.getByText('Hybrid Semantic & Benchmark Calibration').first(), 2800);
  await smoothScroll(0, 1400);
  await page.screencast.stop();
}""",

    # Step 2 (~28s): Live Frontend Overview across Landing Sections 01-04
    "scene_02.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_02.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const homeLink = page.getByRole('link', { name: 'ResumeIQ' }).first();
  await hoverInspect(homeLink, 1200);
  await homeLink.click();
  await page.waitForURL('http://localhost:3000/');
  await smoothScroll(780, 1800);
  await sweepPoints([[520, 420], [1160, 440]], 1200);
  await smoothScroll(1520, 2000);
  await sweepPoints([[460, 480], [920, 400], [1340, 400], [920, 650], [1340, 650]], 1400);
  await smoothScroll(2350, 1800);
  await sweepPoints([[560, 520], [1220, 520]], 1400);
  await smoothScroll(3050, 1600);
  await sweepPoints([[720, 520]], 1400);
  await smoothScroll(0, 1400);
  await page.screencast.stop();
}""",

    # Step 3 (target 24.70s -> ~27s): Analyze studio overview
    "scene_03.js": """async page => {
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_03.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const nav = page.getByRole('link', { name: 'Analyzer' }).first();
  await hoverInspect(nav, 1800);
  await nav.click();
  await page.waitForURL('**/analyze');
  await page.getByText('Ready to upload a PDF or DOCX resume').waitFor({ timeout: 10000 });
  await hoverInspect(page.getByRole('status').first(), 3600);
  await hoverInspect(page.getByText('Choose file'), 3800);
  await hoverInspect(page.getByRole('heading', { name: 'Workspace Resumes' }), 3600);
  await hoverInspect(page.getByRole('region', { name: 'Editable Parse Preview' }), 3400);
  await smoothScroll(400, 2200);
  await sweepPoints([[1260, 480], [1140, 620]], 1300);
  await smoothScroll(0, 1600);
  await sweepPoints([[620, 460]], 1200);
  await page.screencast.stop();
}""",

    # Step 4 (target 31.10s -> ~33s): Upload synthetic PDF resume
    "scene_04.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_04.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const labelInput = page.getByPlaceholder('Defaults to uploaded filename');
  await hoverInspect(labelInput, 1400);
  await labelInput.click();
  await labelInput.fill('');
  await labelInput.pressSequentially('Alex Morgan — Sample PDF', { delay: 50 });
  await hoverInspect(page.getByText('Choose file'), 1800);
  await page.locator('input[type="file"]').setInputFiles('/tmp/video_audit/samples/Alex_Morgan_Sample.pdf');
  await page.getByText(/Successfully extracted.*Alex_Morgan_Sample\.pdf/).waitFor({ timeout: 15000 });
  await hoverInspect(page.getByText('Confidence'), 3800);
  await hoverInspect(page.getByText('Extracted Contact Signals (Masked)'), 4600);
  await hoverInspect(page.getByText(/Detected Canonical Skills/), 4600);
  await smoothScroll(480, 2400);
  await sweepPoints([[1240, 480], [1180, 660]], 1600);
  await smoothScroll(0, 1800);
  await sweepPoints([[1360, 360]], 1600);
  await page.screencast.stop();
}""",

    # Step 5 (target 25.40s -> ~28s): Upload synthetic DOCX resume + table warning + switch back to PDF
    "scene_05.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_05.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const labelInput = page.getByPlaceholder('Defaults to uploaded filename');
  await hoverInspect(labelInput, 1400);
  await labelInput.click();
  await labelInput.fill('');
  await labelInput.pressSequentially('Alex Morgan — Sample DOCX', { delay: 50 });
  await hoverInspect(page.getByText('Choose file'), 1600);
  await page.locator('input[type="file"]').setInputFiles('/tmp/video_audit/samples/Alex_Morgan_Sample.docx');
  await page.getByText(/Successfully extracted.*Alex_Morgan_Sample\.docx/).waitFor({ timeout: 15000 });
  const warnings = page.getByLabel('Extraction Warnings');
  if (await warnings.count() > 0) {
    await hoverInspect(warnings, 4800);
  } else {
    await sweepPoints([[1150, 340], [1340, 340]], 1800);
  }
  await hoverInspect(page.getByRole('region', { name: 'Workspace Resumes' }), 4200);
  const pdfItem = page.getByRole('button', { name: /Alex Morgan — Sample PDF/i }).first();
  await hoverInspect(pdfItem, 1800);
  await pdfItem.click();
  await page.waitForTimeout(800);
  await sweepPoints([[1280, 360], [1160, 440]], 1600);
  await page.screencast.stop();
}""",

    # Step 6 (target 31.10s -> ~33s): Open /results & configure AI Engineer + Student/Fresher
    "scene_06.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_06.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const analyzeLink = page.getByRole('link', { name: 'Analyze Resume' }).last();
  await hoverInspect(analyzeLink, 1800);
  await analyzeLink.click();
  await page.waitForURL('**/results**');
  await page.locator('#results-role-select').waitFor({ timeout: 10000 });
  await sweepPoints([[680, 320]], 1200);

  for (const modeLabel of ['Job Description', 'Custom Skills', 'General Audit (No JD)', 'Career Role']) {
    const btn = page.getByRole('button', { name: modeLabel });
    await hoverInspect(btn, 2200);
    await btn.click();
    await page.waitForTimeout(400);
  }

  const trackSel = page.locator('#results-track-select');
  await hoverInspect(trackSel, 2400);
  await trackSel.selectOption('student_fresher');

  const roleSel = page.locator('#results-role-select');
  await hoverInspect(roleSel, 2800);
  await roleSel.selectOption('ai-engineer');

  await hoverInspect(page.getByRole('button', { name: 'Run Evaluation' }), 4800);
  await page.screencast.stop();
}""",

    # Step 7 (target 21.20s -> ~23.5s): Click Run Evaluation -> persisted /results/:id
    "scene_07.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_07.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const runBtn = page.getByRole('button', { name: 'Run Evaluation' });
  await hoverInspect(runBtn, 1800);
  await runBtn.click();
  await page.waitForURL(/\/results\/[a-zA-Z0-9-]+/, { timeout: 20000 });
  await page.getByText('Resume Quality Score').waitFor({ timeout: 15000 });
  await sweepPoints([[460, 380]], 1000);

  for (const cardText of [
    'Resume Quality Score',
    'Resume Structure Score',
    'ATS Compatibility Estimate',
    'Job Match Score'
  ]) {
    await hoverInspect(page.getByText(cardText).first(), 3200);
  }
  await sweepPoints([[960, 420]], 1800);
  await page.screencast.stop();
}""",

    # Step 8 (target 36.30s -> ~38.5s): Explain 8-Dimension Profile & Quality 6 categories
    "scene_08.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_08.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await smoothScroll(380, 2000);
  await hoverInspect(page.getByRole('heading', { name: '8-Dimension Independent Evaluation Profile' }), 2800);
  await sweepPoints([[500, 520], [840, 520], [1180, 520], [1460, 520]], 1000);

  await smoothScroll(720, 2000);
  await hoverInspect(page.getByRole('heading', { name: 'Quality Category Breakdown' }), 2600);
  for (const cat of [
    'Structure & Format',
    'Technical Skills',
    'Education',
    'Projects & Portfolio',
    'Contact Information',
    'Completeness & Action Verbs'
  ]) {
    await hoverInspect(page.getByText(cat, { exact: true }).first(), 2800);
  }
  await sweepPoints([[620, 620]], 1600);
  await page.screencast.stop();
}""",

    # Step 9 (target 22.80s -> ~25s): Explain ATS Compatibility Estimate & Notes
    "scene_09.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_09.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await hoverInspect(page.getByRole('heading', { name: 'ATS Parseability Breakdown' }), 2600);
  for (const row of [
    'Text Extract Parseability (30%)',
    'Standard Section Headings (20%)',
    'Skill Keyword Density (35%)',
    'Format & Readability (15%)'
  ]) {
    await hoverInspect(page.getByText(row), 2800);
  }
  await hoverInspect(page.getByRole('heading', { name: 'Evaluation Notes' }), 3400);
  const sub = page.getByRole('heading', { name: /Structure & Confidence Sub-Metrics/ });
  if (await sub.count() > 0) {
    await hoverInspect(sub, 3000);
  }
  await sweepPoints([[1260, 540]], 1400);
  await page.screencast.stop();
}""",

    # Step 10 (target 32.60s -> ~35s): Skill Proof & Matched/Missing Filters
    "scene_10.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_10.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await smoothScroll(1550, 2000);
  const proof = page.getByRole('heading', { name: /Skill Proof & Listing Audit/ });
  if (await proof.count() > 0) {
    await hoverInspect(proof, 3200);
    await sweepPoints([[480, 520], [960, 520], [1420, 520]], 1200);
  }
  await smoothScroll(2140, 2000);
  await hoverInspect(page.getByRole('heading', { name: /Skill Evidence & Keyword Gaps/ }), 2800);

  const filterGroup = page.getByRole('group', { name: 'Filter skill matches' });
  const btns = filterGroup.locator('button');
  const cnt = await btns.count();
  for (let i = 1; i < cnt; i++) {
    await hoverInspect(btns.nth(i), 2200);
    await btns.nth(i).click();
    await sweepPoints([[840, 560]], 1600);
  }
  await hoverInspect(btns.nth(0), 2000);
  await btns.nth(0).click();
  await sweepPoints([[620, 580]], 2000);
  await page.screencast.stop();
}""",

    # Step 11 (target 26.00s -> ~28.5s): Prioritized Recommendations & Grounded Assistant
    "scene_11.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_11.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await hoverInspect(page.getByRole('heading', { name: 'Prioritized Recommendations' }), 2600);
  const priGroup = page.getByRole('group', { name: 'Filter recommendations by priority' });
  const highBtn = priGroup.locator('button').nth(1);
  await hoverInspect(highBtn, 1800);
  await highBtn.click();
  await sweepPoints([[720, 520]], 1400);
  const allBtn = priGroup.locator('button').nth(0);
  await hoverInspect(allBtn, 1600);
  await allBtn.click();

  const assistant = page.getByRole('region', { name: 'Grounded Analysis Assistant' });
  await hoverInspect(assistant, 2200);
  const qInput = page.locator('#assistant-question-input');
  await hoverInspect(qInput, 1200);
  await qInput.click();
  await qInput.fill('');
  await qInput.pressSequentially('Why did I receive these Quality, Structure, and ATS scores?', { delay: 38 });
  const askBtn = page.getByRole('button', { name: 'Ask Assistant' });
  await hoverInspect(askBtn, 1200);
  await askBtn.click();
  await page.getByText('Cited Knowledge Base Rules').first().waitFor({ timeout: 15000 });
  await smoothScroll(3800, 1600);
  await sweepPoints([[620, 560], [1180, 620]], 2000);
  await page.screencast.stop();
}""",

    # Step 12 (target 21.60s -> ~24s): Dashboard & History + KPI cards + Analysis PDF download
    "scene_12.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_12.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  await smoothScroll(0, 1000);
  const histLink = page.getByRole('link', { name: 'History' }).first();
  await hoverInspect(histLink, 1400);
  await histLink.click();
  await page.waitForURL('**/history');
  await page.getByText('Persisted Analysis Records').waitFor({ timeout: 10000 });

  for (const kpi of ['Saved Analyses', 'Highest Quality Score', 'Latest ATS Estimate', 'Average Job Match']) {
    await hoverInspect(page.getByText(kpi).first(), 2200);
  }

  const withMatchBtn = page.getByRole('button', { name: 'With Job Match' });
  await hoverInspect(withMatchBtn, 1400);
  await withMatchBtn.click();
  await sweepPoints([[720, 520]], 1100);
  await page.getByRole('button', { name: 'All' }).click();

  const pdfBtn = page.getByTitle('Download Analysis PDF Report').first();
  await hoverInspect(pdfBtn, 1800);
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    pdfBtn.click(),
  ]);
  await dl.path();
  await sweepPoints([[980, 480]], 2200);
  await page.screencast.stop();
}""",

    # Step 13 (target 22.70s -> ~25s): Builder overview & Student Starter
    "scene_13.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_13.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const builderLink = page.getByRole('link', { name: 'Builder' }).first();
  await hoverInspect(builderLink, 1400);
  await builderLink.click();
  await page.waitForURL('**/builder**');
  await page.getByRole('heading', { name: 'Student Resume Builder' }).waitFor({ timeout: 10000 });
  await hoverInspect(page.locator('#builder-load-resume'), 2600);

  const starterBtn = page.getByRole('button', { name: 'Student Starter' });
  await hoverInspect(starterBtn, 2000);
  await starterBtn.click();
  await page.getByText(/Loaded the 5-section student resume structure/i).waitFor({ timeout: 10000 });

  await hoverInspect(page.getByRole('navigation', { name: 'Section list' }), 3600);
  await hoverInspect(page.locator('#builder-preview-pane'), 4800);
  await sweepPoints([[1400, 620]], 2000);
  await page.screencast.stop();
}""",

    # Step 14 (target 16.80s -> ~19s): Toggle Swiss Technical <-> Academic Editorial
    "scene_14.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_14.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const tpl = page.locator('#builder-template-select');
  await hoverInspect(tpl, 2000);
  await tpl.selectOption('academic-editorial');
  await hoverInspect(page.locator('#builder-preview-pane'), 4600);

  await hoverInspect(tpl, 1800);
  await tpl.selectOption('swiss-technical');
  await hoverInspect(page.locator('#builder-preview-pane'), 4600);

  await sweepPoints([[1360, 440]], 2200);
  await page.screencast.stop();
}""",

    # Step 15 (target 19.40s -> ~22s): Live editing Alex Morgan + skills + Save Draft
    "scene_15.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_15.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const titleEl = page.locator('#builder-resume-title');
  await hoverInspect(titleEl, 1000);
  await titleEl.fill('Alex Morgan — AI Engineer Draft');

  const nameEl = page.locator('#contact-full-name');
  await hoverInspect(nameEl, 900);
  await nameEl.click();
  await nameEl.fill('');
  await nameEl.pressSequentially('Alex Morgan', { delay: 55 });

  const emailEl = page.locator('#contact-email');
  await hoverInspect(emailEl, 800);
  await emailEl.click();
  await emailEl.fill('');
  await emailEl.pressSequentially('alex.morgan@example.edu', { delay: 42 });

  const skillsNav = page.getByRole('button', { name: /TECHNICAL SKILLS|Technical Skills/i }).first();
  await hoverInspect(skillsNav, 1400);
  await skillsNav.click();

  const skillInput = page.getByPlaceholder(/Python, TypeScript/i);
  await hoverInspect(skillInput, 900);
  await skillInput.click();
  await skillInput.pressSequentially('Docker, FastAPI', { delay: 48 });
  await page.getByRole('button', { name: 'Add Skill' }).click();
  await sweepPoints([[1420, 460]], 1600);

  const saveBtn = page.getByRole('button', { name: 'Save Draft' });
  await hoverInspect(saveBtn, 1400);
  await saveBtn.click();
  await page.getByText(/Draft saved cleanly/i).waitFor({ timeout: 10000 });
  await sweepPoints([[1360, 420]], 2200);
  await page.screencast.stop();
}""",

    # Step 16 (target 15.70s -> ~18s): Export Vector PDF via ReportLab
    "scene_16.js": """async page => {
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_16.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const expBtn = page.getByRole('button', { name: 'Export PDF' });
  await hoverInspect(expBtn, 2200);
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    expBtn.click(),
  ]);
  await dl.path();
  await page.getByText(/PDF exported/i).waitFor({ timeout: 15000 });
  await hoverInspect(page.getByText(/PDF exported/i).first(), 3000);
  await smoothScroll(380, 2000);
  await sweepPoints([[1420, 480], [1360, 640]], 2000);
  await smoothScroll(0, 1400);
  await page.screencast.stop();
}""",

    # Step 17 (target 31.30s -> ~34-37s): Methodology, Sample Verification & Landing 3D Prism Closing
    "scene_17.js": """async page => {
  await page.goto('http://localhost:3000/builder', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Student Resume Builder' }).waitFor({ timeout: 10000 });
  await page.screencast.start({ path: '.playwright-cli/video_audit/clips/scene_17.webm', size: { width: 1920, height: 1080 }, fps: 30 });
""" + COMMON_HELPERS + r"""
  const aboutLink = page.getByRole('link', { name: 'Methodology' }).first();
  await hoverInspect(aboutLink, 800);
  await aboutLink.click();
  await page.waitForURL('**/about**');
  await page.getByRole('heading', { name: /How ResumeIQ Evaluates Resumes/i }).waitFor({ timeout: 10000 });
  await smoothScroll(460, 1100);
  await sweepPoints([[520, 360], [1220, 380]], 900);
  await smoothScroll(0, 750);

  const analyzerLink = page.getByRole('link', { name: 'Analyzer' }).first();
  await hoverInspect(analyzerLink, 700);
  await analyzerLink.click();
  await page.waitForURL('**/analyze**');
  const webSampleBtn = page.getByRole('button', { name: /Synthetic Fresher Sample.*Web Developer/i }).first();
  await webSampleBtn.waitFor({ timeout: 10000 });
  await hoverInspect(webSampleBtn, 800);
  await webSampleBtn.click();
  await page.getByText(/TypeScript/i).first().waitFor({ timeout: 10000 });
  await sweepPoints([[1160, 480], [1340, 540]], 1000);

  const homeLink = page.getByRole('link', { name: 'ResumeIQ' }).first();
  await hoverInspect(homeLink, 700);
  await homeLink.click();
  await page.waitForURL('http://localhost:3000/');
  await page.waitForSelector('canvas', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1400);
  await sweepPoints([
    [1220, 360], [1460, 340], [1480, 490], [1220, 500], [520, 340]
  ], 1000);
  await page.screencast.stop();
}""",
}


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(".playwright-cli/video_audit/clips", exist_ok=True)
    for name, code in SCENES.items():
        path = os.path.join(OUT_DIR, name)
        with open(path, "w", encoding="utf-8") as f:
            f.write(code.strip() + "\n")
    print(f"Wrote {len(SCENES)} fast capture scripts into {OUT_DIR}")


if __name__ == "__main__":
    main()
