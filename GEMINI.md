# Fix Live Scores Not Displaying and Add Match Schedule Table

The football news page is working correctly.
However, the **Live Scores page is not displaying any matches** and only shows the fallback message:

"Match data unavailable – Please try again later."

You need to debug and fix the problem.

---

# 1. Debug the Live Scores API

Route:
/live-scores

The backend uses the SportMonks Football API.

Example endpoint:

https://api.sportmonks.com/v3/football/fixtures

Check the following issues:

1. Verify that the API request is working.
2. Log the raw API response.
3. Confirm that `payload.data` contains matches.
4. Ensure the following relations are included:

participants
league
scores
state

Correct query example:

/v3/football/fixtures?filter[date]=TODAY&include=participants;league;scores;state

If the API response structure is different, update the parsing logic.

---

# 2. Fix Score Parsing

SportMonks often returns scores in multiple objects.

Make sure the system correctly extracts:

home team
away team
home score
away score

Handle cases where the match has not started yet.

---

# 3. Add Match Schedule (Fixtures Table)

Create a **fixtures schedule table** showing upcoming matches.

New page:

/fixtures

Fetch matches starting **from today forward**.

Example API query:

/v3/football/fixtures?filter[date_from]=TODAY&include=participants;league

Display in a table:

League
Home Team
Away Team
Kickoff Time
Match Status

Example UI:

Premier League
Arsenal vs Chelsea
20:45
Scheduled

---

# 4. Allow Users to Select Matches on the Same Day

If multiple matches are played on the same day:

Provide a **dropdown or filter** so users can choose which match to view.

Example:

All Leagues
Premier League
La Liga
Champions League

Users should also be able to filter matches by league.

---

# 5. Live Score Updates

Live scores should update automatically every **5 minutes**.

Use:

revalidate: 300

or implement frontend polling every 5 minutes.

---

# 6. Error Handling

If the API fails:

- log the error
- return fallback data
- prevent the UI from breaking

---

# Goal

Create a **working football live score system** that:

- displays today's matches
- updates every 5 minutes
- supports multiple leagues
- includes a fixtures schedule page for upcoming matches.
