# Notification System Design

## Goal
Show the top 10 unread notifications first so users see the most important notices right away.

## How Priority Works
Notifications are ordered by two things:

1. Type
   - Placement is the most important
   - Result is next
   - Event is last
2. Time
   - Newer notifications come before older ones within the same type

## What the code does
- Fetch notifications from the API.
- Give each notification a priority score based on type and timestamp.
- Sort notifications by that score.
- Keep the first 10 notifications.

## When new notifications arrive
For a stream of notifications, keep only the top 10 in memory.
- Calculate the score for the new notification.
- If it is stronger than the current lowest top item, replace that item.
- Otherwise keep the existing top 10.

## Output
The script prints the top 10 notifications in a plain text list that looks like the required result. No color styling is used.
