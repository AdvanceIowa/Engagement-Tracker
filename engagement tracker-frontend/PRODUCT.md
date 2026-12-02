# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Advance Iowa staff who record engagements the organization has with other organizations and businesses throughout a fiscal year, for the purpose of compiling required annual reports.

## Product Purpose

"Milestone" is an intake and tracking system for Advance Iowa's engagement activity. Staff log each engagement through an intake form; the collected data replaces the manual spreadsheets Advance Iowa currently fills out each fiscal year and compiles into the annual report.

## Positioning

Purpose-built to mirror Advance Iowa's actual fiscal-year reporting structure (program track → engagement category → category-specific fields), rather than a generic CRM or form builder.

## Operating Context

Intake flow (as currently specified, still fluid):

1. Program track: **Business Succession** or **Strategic Growth**.
2. Engagement category: **Speaking Engagement**, **Organizational Engagement**, or **Business Assistance**.
3. Category-specific fields:
   - **Speaking Engagement:** presentation name, address or virtual, date, email, number of participants (student and non-student headcounts), notes.
   - **Organizational Engagement:** organization name, email, date, contact name, address, notes.
   - **Business Assistance:** address, contact name, email, employee count (full-time & part-time), notes.

Data is compiled into an annual report at fiscal year end.

## Capabilities and Constraints

- Intake form fields are confirmed for the three engagement categories above but explicitly described by the user as fluid — expect additions/changes.
- Source of truth for current manual process is a set of fiscal-year spreadsheets (referenced by the user, not yet provided as files).
- Sign-in only, no self-service signup — accounts are provisioned by an Advance Iowa administrator, not created by staff themselves. Exact auth requirements (roles, SSO, provisioning flow, etc.) not yet defined.

## Brand Commitments

- Parent organization: **Advance Iowa**.
- System name: **Milestone** (chosen from proposed directions during design intake).
- Brand colors: purple and gold.

## Evidence on Hand

- No files provided yet; engagement fields above were transcribed from the user's description of their fiscal-year spreadsheets. Future work should not fabricate additional fields beyond what's listed here without confirmation.

## Product Principles

- Internal operational tool: prioritize clarity and speed of data entry over persuasion or marketing.
- Structure mirrors the real reporting categories staff already think in (program track, engagement type, category fields) — don't invent a different taxonomy.
- Treat the intake taxonomy as provisional; design should tolerate added/changed fields without a rebuild.
