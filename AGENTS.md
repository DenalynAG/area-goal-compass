 # Architecture

- Leader Pass dashboard uses directory profiles and each organizational unit's assigned leader ID for individual rows, without additional profile queries or changes to aggregate leader metrics.
- Total KPI uses a shared target helper: target sums January–November when the KPI calc method is sum (or a per-KPI target override), otherwise uses the monthly target (latest override or base); target, traffic light and progress share the result. Total KPI also shows per-KPI Meta Revisión / Real Revisión (kpis.review_target / review_actual), editable only by Super Admin and HR (DB trigger guard); when both are set, review compliance uses the same normal/inverse ratio helper as actual/target values, otherwise the usual calculation, keeping both input paths consistent.
- Area and owner progress use a shared indicator-level average scoped by objective IDs, so objectives with different indicator counts do not distort the consolidation.
- KPI row traffic lights and displayed compliance share the same performance-ratio helper, including inverse indicators; objective and general-average labels use the same percentage-status helper to prevent conflicting classifications.
- KPI month eligibility uses a shared helper for forms, inline saves, imports and lock controls, with a database CHECK constraint as the final guard against excluded periods.
- Actual KPI aggregation uses calendar-string month matching, never local Date parsing, so Bogotá cannot shift first-of-month records; Total KPI averages eleven January–November months (startMonth=1) while dashboard area compliance cutoffs stay February–November (default startMonth=2) through the same helper.
- Rectangular radii resolve through the global radius token; global control selectors cover legacy pill buttons while preserving native switch and radio shapes.
- Evidence lists and counters read all API pages in stable order through fetchAllRows, so monthly and total counts never truncate at the response row limit.
- Leader Pass shares full-year period and template helpers; imports store canonical YYYY-MM keys so historical edits and monthly reads address the same records.
- Vacancy approval is restricted to is_vacancy_approver() (email list in DB) enforced by trigger guard_vacancy_approval; why: only four named people may approve.
- Vacancy Excel validation uses a pure parser with refreshed catalogs before matching; why: unloaded areas must not reject valid rows, and subareas must remain within their registered area.
- Objective owners marked inactive (objective_owner_exclusions, toggled by Super Admin/HR) are excluded from area, subarea and dashboard compliance totals but keep their own % visible; why: inactive people must not distort area results.
