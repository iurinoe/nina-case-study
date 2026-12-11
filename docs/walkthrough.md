# Walkthrough for calls (5 to 8 minutes)

Share the screen on the **Architecture map**. Click in this order.

1. **Start with the problem (30 s).** The CRM could not run a custom AI agent, so the design is webhook in, API calls out. Click **Inbound webhook + debounce**: bursts of messages become one answer.
2. **State (1 min).** Click **State machine + guards**. Say that the whole conversation state is JSON in a CRM custom field, read and written every turn, and that several guards came from real production bugs (duplicate webhooks, broadcasts polluting the history).
3. **Routing (1 min).** Click **L0 Router**, then **Switch Agent**. The router is a cheap silent classifier with ordered rules. Agents hand over by changing one field.
4. **Agents (2 min).** Open **L1 SDR** (region first), then **L4 Checkout** (the hard gate before creating a payment link). Open the prompt outline to show structure: contract of output, anti-loop rules, tool usage rules.
5. **Tools (1 to 2 min).** From L4, click a tool such as **Assisted checkout**, then **Open the workflow** and click a code node. Mention the mix: REST, GraphQL, one MCP endpoint, a Drive-to-CDN photo pipeline with cache.
6. **Output (1 min).** Click **Process agent output** (never trust model JSON), **Loop decision** (max 3 redirects), **Inactivity check** (cold leads go to a human).
7. **Close with limits (30 s).** No production RAG, no formal evals, quality came from conversation review and journey simulations, voice is speech-to-text only.

## Questions to expect

- *Why n8n and not code?* Speed of iteration with the sales team and visibility of every step; 28 versions in three months.
- *How did you test?* Reviewing real conversations to find failures, then end-to-end journey simulations before each change.
- *What would you change?* Add automated evals over saved conversations, move state out of CRM custom fields, and add monitoring for tool failures.
