# Call the API

## Call shape

- `query`: required string.
- `maxResults`: default 10, capped at 20.
- `maxDescriptionLength`: default 3000, valid range 1000–8000. Values below 1000 fail validation.
- The response is a JSON **string** in `content[0].text`, not `structuredContent`:

  ```json
  {
    "success": true,
    "summary": {"total_results": 5, "returned_results": 5, "execution_time_seconds": 0.04},
    "results": [{"rank": 1, "title": "...", "url": "...", "description": "..."}]
  }
  ```

- `summary.total_results` only counts returned results, capped by `maxResults`; it is not a true total, so use several queries for recall.
- `description` is a raw page excerpt, not a summary.

## Key and auth failures

- Never print, echo, or log the API key.
- If `CERAMIC_AI_API_KEY` is missing or the API returns `401`, stop and tell the user to create a key at https://platform.ceramic.ai/keys, then set it as `CERAMIC_AI_API_KEY` in `~/.pi/agent/mcp.json`.
