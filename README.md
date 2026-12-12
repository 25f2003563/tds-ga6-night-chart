# TDS GA6 – The chart without a CSV

This repo holds the answer to the GA6 question "The chart without a CSV".

- `report.json`: the assignment ID and the exact revenue for each date code (whole dollars).
- `extract.txt`: how the values were extracted from the interactive chart (the script plus the agent steps), so anyone can reproduce them.

A scheduled AI agent (Claude Code) checked the assignment page overnight. When the chart opened, it read the
data straight from the chart's underlying data (no eyeballing), wrote these files, committed them, and
submitted a permalink to `report.json` at that commit.

No sign-in links, tokens or emails are stored here.
