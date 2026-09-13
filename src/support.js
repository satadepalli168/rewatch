import {appGuide} from './app-guide.js';
// Keep unsent drafts in memory, scoped to the signed-in account.
const drafts=new Map();
export function mountSupport(root,{userId}){
 root.innerHTML=`${appGuide()}<div class="eyebrow">WE’RE HERE TO HELP</div><h1>Email support</h1><p class="muted">Tell us what went wrong and what you expected to happen. Email support is not available yet. You can draft your problem below; nothing will be sent.</p><form class="support-form"><label>What problem are you facing?<textarea name="problem" required minlength="10" maxlength="5000" placeholder="What were you trying to do? What happened instead?"></textarea></label><p class="muted">Please don’t include passwords, payment details, or other sensitive information. Your signed-in account will identify your report.</p><button type="submit" class="primary" disabled aria-describedby="support-availability">Email support</button><p id="support-availability" class="muted">Email delivery is currently disabled.</p><p role="status" aria-live="polite"></p></form>`;
 const form=root.querySelector('form'),input=form.elements.problem;
 input.value=drafts.get(userId)||'';
 input.oninput=()=>{drafts.set(userId,input.value);};
 // Also prevent keyboard/programmatic form submission while delivery is disabled.
 form.onsubmit=event=>event.preventDefault();
}
