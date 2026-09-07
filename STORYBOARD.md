# Storyboard

Open Storyboard in the sidebar, or open a movie/show and choose **Open Storyboard**. Mobile users can also reach it through Collection → Storyboard.

Each title has a personal memory, film/show notes, a first-watch choice (Theatre, OTT, Television, Re-release), and an optional venue/platform name. Custom/plain, a Syd Field-inspired three-act study, and a Save the Cat-inspired 15-beat study provide editable headings and up to 30 sections per template. Templates retain independent notes.

Click **Save storyboard** to sync to the signed-in account. Unsaved drafts survive navigation within the current tab; closing or refreshing an unsaved tab triggers a browser warning. Drafts are not automatically synchronized. Notes are not shared with the community; existing owner troubleshooting access still applies.

Database setup: apply `database/storyboard.sql` after the existing schema. The nullable JSONB column inherits library ownership and membership policies. No new elevated credentials are required. Server size constraint: 500KB; client limit: 450KB and 10,000 characters per note.

Validation: 34 unit tests passed, production build passed, database column and existing RLS confirmed. Isolated browser checks verified first-watch selection, independent template notes, save/reload persistence, and mobile stacking. The isolated save test uses local storage, not the owner's real journal.
