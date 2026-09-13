import {adminWelcome} from './admin-welcome.js';
export function appGuide(){
 const features=[
 ['Start here','Sign in with Google and request access. Once admitted, open My profile, choose your permanent username, add your name and bio, and choose what to share. Start with a few watched titles and honest ratings to give recommendations useful signals.'],
 ['Home · Find my movie','Choose your mood, language, genre and available time. Mark a suggestion as right or not right to guide future picks. Upcoming and this-week releases help you see what is arriving.'],
 ['Browse films','Search movies, shows and anime, or filter by language, year, genre and IMDb rating where available. Click a title to explore its story; use the poster or popcorn control for Your Take.'],
 ['Swipe movies','Explore titles you have not already rated or given a status. Interested and Not Interested help recommendations learn your preferences; Interested does not automatically save a title to your collection.'],
 ['Your Take · Ratings and status','Choose Want to watch, Watched, or another available status. Rating becomes available when Watched is selected, from 0.25 to 5 in quarter-point steps. Write or update your review as your opinion changes.'],
 ['Rewatch Meter','Your regular rating describes how much you liked a title. The Rewatch Meter describes how much you want to watch it again. Update both after another viewing.'],
 ['My collection and My journal','Keep your saved titles, watchlist, watched history and reviews together. Collection recommendations help you choose from your own titles. Never want to watch excludes a title from recommendations.'],
 ['Film details and previews','Read the plot, cast and release information. Play a trailer from the poster. On desktop, a saved scene preview can play for 30 seconds from its configured start time. Clips depend on the links added for that title.'],
 ['Music collection','Explore linked songs, albums, background scores and jukeboxes. Use listening links to open the source; availability depends on the title’s music records.'],
 ['My taste and recommendations','Ratings, watchlists, rewatches, browsing and feedback help rank titles. Recommendations are estimates, not guarantees: keep giving feedback to improve the signals.'],
 ['Profiles, followers and community','Create a profile, follow members and explore shared reviews. Public visitors see only what the owner has chosen to share. Opening titles requires sign-in.'],
 ['Sharing','Share your profile link or a profile image. After saving a review, you can share its story. Available sharing apps depend on your device and browser.'],
 ['Privacy and access','Choose discoverability and public sharing in profile settings. Your email and private notes are not part of public profile sharing. Admission remains controlled by Rewatch’s access settings.']
 ];
 return `<section class="app-guide"><h1>What is this app?</h1>${adminWelcome().replace('<details class="admin-welcome">','<details class="admin-welcome" open>')}<h2>Your guide to Rewatch</h2>${features.map(([title,text],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><p>${text}</p></details>`).join('')}<p class="muted">Rewatch is a personal, non-commercial project. Membership is free, and its source code is available under the MIT license.</p></section>`;
}
