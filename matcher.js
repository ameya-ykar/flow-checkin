// Flow Check-in — Zero-Scraping Matcher (Strict User-Initiated Context Only)

window.FlowMatcher = (function () {
  function matchCheckIn(text, verticalConfig) {
    const lower = text.toLowerCase();
    const hits = [];

    for (const task of verticalConfig.tasks) {
      if (
        lower.includes(task.id.toLowerCase()) ||
        lower.includes(task.name.toLowerCase())
      ) {
        return {
          status: "matched",
          task,
          note: null
        };
      }
      if (task.keywords.some((kw) => lower.includes(kw))) {
        hits.push(task);
      }
    }

    if (hits.length === 1) {
      return {
        status: "matched",
        task: hits[0],
        note: null
      };
    }

    if (hits.length > 1) {
      return {
        status: "unsure",
        task: null,
        note: `Mentions ${hits.length} items (${hits
          .map((h) => h.id)
          .join(" & ")}). Confirm which gets this hour.`
      };
    }

    return {
      status: "unsure",
      task: null,
      note: "Too vague to match without guessing. Pick the task/matter below."
    };
  }

  function buildDraftRows(checkIns, verticalConfig) {
    return verticalConfig.hours.map((hour) => {
      const text = checkIns[hour];
      if (!text) {
        return {
          hour,
          status: "unaccounted",
          checkIn: null,
          taskId: "",
          taskName: "",
          tag: "",
          note: "No check-in logged. Fill in before approving.",
          progress: ""
        };
      }

      const match = matchCheckIn(text, verticalConfig);
      return {
        hour,
        status: match.status,
        checkIn: text,
        taskId: match.task ? match.task.id : "",
        taskName: match.task ? match.task.name : "",
        tag: match.task ? match.task.tag : "",
        note: match.note,
        progress: text.charAt(0).toUpperCase() + text.slice(1)
      };
    });
  }

  return {
    matchCheckIn,
    buildDraftRows
  };
})();
