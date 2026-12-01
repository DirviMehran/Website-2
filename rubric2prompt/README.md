# Rubric2Prompt v2.0
A static, public educational prototype hosted on GitHub Pages. Template mode composes the input and permanent protocol without inference or storing assessment data on a server. Local AI mode optionally loads WebLLM 0.2.86 and Qwen2.5-7B-Instruct-q4f16_1-MLC in a browser worker; it uses a conservative 6,000-character context limit, 1,500 output tokens, and falls back to the full meta-prompt if inference fails or is truncated. Third-party code and model weights are downloaded only when selected. Model capabilities and browser support vary. No confidential data should be entered. Browser inference has not yet been end-to-end validated. The protocol is a prioritised 12-section core covering the agreed 25 essential aspects, plus 16 selectable specialist rules. Suggestions are deterministic and based on assessment-type keywords; educators confirm the selection. It is not an empirically validated system.

The permanent safeguards live in protocol.js; generated guidance is appended, not allowed to replace them. The user must review the final guide and obtain academic approval before consequential marking.

Supported file formats: plain text, Markdown, CSV. Paste text from Word or PDF; those file formats are not directly parsed in this release.

Next phase: optional hosted inference using Cloudflare Workers AI. Deploy an authenticated, rate-limited Worker with an AI binding, restrict allowed origins, require verified anti-abuse tokens, cap input/output size and enforce a budget. Keep the site on GitHub Pages and use a separate serverless endpoint. Do not embed API keys, publish an unprotected inference endpoint, enable paid usage without approval, or send assessment text to a provider without informed consent and appropriate institutional authorisation. Cloudflare account access and configuration are not available in this prototype.

References: https://github.com/mlc-ai/web-llm ; https://developers.cloudflare.com/workers-ai/ ; https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/ .

Tests before deployment: template content and original criteria preserved, missing inputs rejected by form, file size validation, local mode fallback, download/copy, mobile layout. Actual browser/GPU and user testing remain to be completed.

## Version 2.0
The twelve core sections are always embedded in generated text. Sixteen specialist modules can be selected independently; the suggestion button adds relevant modules but never silently removes selections. Template and local AI outputs include the original assessment and selected rules. The original v1.0 remains in Git history. Detailed institutional governance, appeals, data-protection assessments and empirical monitoring remain outside the default marking prompt; no claim that these obligations are removed. The tool produces draft guidance, not student grades. Local AI and external LLM outputs still require academic review; prompt rules are not guarantees of compliance.
