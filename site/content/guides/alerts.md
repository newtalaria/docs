---
title: Alerts
description: Create an alert rule in the dashboard, pick what it watches, and send it to email, chat, or an escalation policy.
section: guides
order: 105
---

An alert rule watches one project and notifies people when something crosses a line. You create and edit rules in the [dashboard](https://one.newtalaria.com).

## Create your first alert

1. Open **Monitors**, then **Alert rules**, and choose **New alert**.
2. When the page is not already scoped to one project, pick the project the rule should watch.
3. Enter a **Name** (required) and an optional **Description**.
4. Choose the **Alert kind** (see below) and set its filters.
5. Choose an **Escalation policy**, or leave it as **None — notification channels only**.
6. Tick at least one **Notification channel**.
7. Leave **Enabled** on and choose **Create alert**.

You land on the alert rules list, which shows the new rule. Open a row to edit it or delete it.

## Alert kinds

| Kind | Fires when |
| --- | --- |
| Issue | An issue is created or reopened. Pick the lifecycle trigger. |
| Metric | Matching event volume crosses a threshold inside a time window. Give the metric name. |
| Performance | A performance measure crosses a threshold. Presets fill in common anomaly settings. |
| Gauge | The latest value of a gauge is at or above the threshold. Add a tag filter such as `container.name` to match one container. |
| Log rate | The count of error-severity log lines in the window crosses the threshold. Optionally limit it to one service name. |

Issue rules need at least one event filter. Level, environment, and tag filters narrow what counts. Threshold rules also take a **Time window**.

## Where the alert goes

**Notification channels** are email, webhook, Slack, PagerDuty, and Teams. Email goes to active organisation admins. The other channels use the destinations configured on the project's settings page, so add those first.

An **escalation policy** pages the people on your [on-call schedules](/guides/on-call-and-incidents/) in steps. Use **Manage escalation policies** from the form to create one.

## Related

- [On-call and incidents](/guides/on-call-and-incidents/)
- [Status pages](/guides/status-pages/)
- [Monitors](/guides/monitors/)
