# Review of "Account Passcode" (S4), version 1.2

Review date: 17 November 2026 · Reviewer: PM, with three product-team reviews (section 5) · This file is round 1 only, kept as the record. The owner answered every point on 17 and 18 November 2026; the confirmed rules are in `PRD-PASSCODE.md`. PRD ids quoted below are those of the PRD of 17 November 2026 and do not exist in version 0.6

**What was reviewed:** the PDF "S4New-Account Passcode", version 1.2 dated 17 November 2026, from "1. Overview" to "5. API specification" (PDF pages 2 to 17). The part under "Previous Version" was not reviewed, as asked.

**What was not checked:** the use case diagram, the mockups, the Figma and the demo video. They are pictures and only the text was read. Any finding about wording on a screen says so. The text was taken out of PDF tables, so a cell may have been read next to the wrong id; every finding names the id so it can be checked against the PDF.

**Rules of this review:** product and business only, no code. No number, limit, period or wording is invented: where one is needed the suggestion says `[OWNER INPUT]`. The owner decisions D-PC1 to D-PC11 are in `IDEA-REVIEW.md` section 5. Where S4 differs from one of them, this review says "differs from D-PCn" and the owner confirms which one stands; it is not treated as a mistake.

---

## 1. Verdict (round 1)

**Not ready to hand to a delivery team.** The idea in S4 is the owner's idea and the structure is right: six business rules, five stories, criteria in a table. But as written, S4 protects the person holding the phone better than it protects the player:

1. **The passcode can be replaced with one code sent to the phone** (BR #03). The person the feature is for is holding that phone.
2. **Anyone in an open session can set the first passcode** with no proof (US-P1). The real player then meets an empty account and is told nothing.
3. **The login shows a passcode step only for accounts that have a passcode** (AC-P4.2, AC-P4.3). An onlooker who sees that step knows the empty account is not real.
4. **Three wrong passcodes at withdrawal can get the account "suspect or banned"** (AC-P5.3). Someone else can do that to the player in three taps.
5. **The core criterion says the opposite of its title** (AC-P4.3 reads "user input valid passcode" and then "trigger decoy mode").

There are 10 blockers, 19 major holes and 4 minor ones below. Six points differ from decisions the owner took on 11 November 2026, and one from a PM default recorded with them (section 3). The reset story is marked "TBD" and section 5 is "TBU", so the document is also unfinished by its own marks.

## 2. What is good

- The feature is split into rules (BR) and stories with criteria. That is the right shape.
- BR #04 states the core behaviour in plain words, including "without any notification of the error" and the way back (log out, log in again). This matches D-PC1, D-PC5 and D-PC10.
- BR #05 lists what must look new. A list is the right tool; it needs to be complete (H-11).
- US-P2 covers a wrong current passcode, a mismatch and an unexpected error. The other stories should reach the same level.
- The passcode is optional (BR #01), which matches D-PC3.

## 3. Where S4 differs from the recorded owner decisions (round 1; all answered)

The owner confirms, for each row, whether S4 or the recorded decision stands. Row 2 is a PM default, not an owner decision.

| # | S4 says | Recorded decision | Hole |
|---|---|---|---|
| 1 | Reset with one code by SMS or Telegram, or a support chat (BR #03, US-P3) | D-PC11: login password, SMS code, a third proof the phone alone cannot give, and a waiting period; the player can cancel | H-01 |
| 2 | The passcode is asked in its own step after the credentials, only when a passcode is set (AC-P4.1 to AC-P4.3) | PM default recorded with D-PC8: the login form looks the same for every player (IDEA-REVIEW section 5; PRD FR-13). D-PC8 itself says only that nothing explains what a wrong passcode does at login | H-03 |
| 3 | Maintenance message on a game, deposit or withdraw (AC-P4.5) | D-PC9: one maintenance message on every tap that starts play, moves money, grants value or changes the account | H-07 |
| 4 | Third wrong passcode at withdrawal: account "suspect or banned TBD" (AC-P5.3) | D-PC10 says a wrong passcode is said at withdrawal; it records no ban | H-06 |
| 5 | The existing withdrawal password is not mentioned (BR #06, US-P5) | D-PC4: the passcode is a separate secret and does not replace the withdrawal password | H-13 |
| 6 | Turning the passcode off is absent | D-PC10 names "turning off the passcode" as a step | H-17 |
| 7 | One nudge at the first login after release (AC-P1.1) | D-PC3: optional, strongly invited | H-18 |

## 4. Holes and suggested fixes (round 1; all closed by the owner)

Each hole gives: where it is in S4, what is wrong, why it matters, and the suggested fix. A fix is wording for the document, not a decision; values still to be decided are `[OWNER INPUT]`. A fix written as GIVEN-WHEN-THEN is a criterion; a fix marked "Rule:" is a business rule.

### 4.1 Blockers

**H-01 · Reset needs only a code sent to the phone** · BR #03 (page 3), AC-P3.1 and AC-P3.2 (pages 10 to 11)
- Problem: a forgotten passcode is reset with one code by SMS or Telegram. Both arrive on the phone. Differs from D-PC11.
- Why it matters: the person holding the phone resets the passcode, opens the real profile and can confirm a withdrawal. Both purposes of the feature are lost.
- Suggested fix: replace BR #03 with "A reset needs the login password, a code sent to the verified phone, and a third proof the phone alone cannot give `[OWNER INPUT: which proof]`. The new passcode works after `[OWNER INPUT]`. During that time the player can cancel the reset." Add: "GIVEN a reset was requested WHEN the player next opens the real profile THEN a notice shows the request AND a cancel button." The other parts of D-PC11 stand unless the owner says otherwise: withdrawals are paused, the ending text is the same for every account, and a recent password reset blocks a passcode reset for a period. Add: "GIVEN any account, with or without a passcode WHEN a reset is requested THEN the same steps and the same ending text are shown."

**H-02 · The first passcode can be set with no proof** · BR #01 (page 3), AC-P1.3 to AC-P1.5 (pages 5 to 7)
- Problem: setup asks only for six digits twice. Nothing proves who is setting it.
- Why it matters: the person holding an open session sets the passcode first. The real player then logs in, lands in the clean profile with 0 đ, and has no way to know why.
- Suggested fix: "GIVEN the passcode is not set WHEN the user confirms the setup modal THEN the system asks the login password AND a code sent to the verified phone before the passcode is saved." This is a PM default taken from the PRD (FR-63, FR-64), for the owner to confirm. An account with no verified phone: `[OWNER INPUT]`. See H-16 for telling the player.

**H-03 · The login tells an onlooker that this account has a passcode** · AC-P4.1 to AC-P4.3 (pages 12 to 14)
- Problem: an account with no passcode logs in "as usual"; an account with a passcode gets a second step, "the system is required user input the passcode". Differs from the PM default recorded with D-PC8 (the login form looks the same for every player; PRD FR-13).
- Why it matters: whoever watches the login, or logs in with the password, sees the passcode step. The empty account that follows is then known to be the clean one. The benefit the owner asked for is gone at the first screen.
- Suggested fix: "The login shows the same passcode field, at the same place, for every account. GIVEN an account with no passcode WHEN any value or no value is entered in that field THEN login proceeds as usual AND no message is shown."

**H-04 · AC-P4.3 says a valid passcode opens decoy mode** · AC-P4.3 (pages 13 to 14)
- Problem: the title is "login with invalid passcode"; the body reads "Then user input valid passcode / Then the system trigger decoy mode".
- Why it matters: this is the core rule. Built as written, the right passcode opens the empty profile.
- Suggested fix: "GIVEN the passcode is set AND the login credentials are accepted WHEN the user enters a passcode that is not the account passcode, or leaves it empty THEN the clean profile opens (BR #05) AND no error message is shown."

**H-05 · No limit on guesses at login** · BR #04 (page 3), US-P4 (pages 12 to 15): no limit found
- Problem: every guess is answered. An empty profile means wrong; a full profile means right.
- Why it matters: someone who knows the password can keep guessing until the real profile opens, and the player never learns that anyone tried.
- Suggested fix: add to BR #04 "Logins are limited to `[OWNER INPUT]` per `[OWNER INPUT: period]`, in the same way for every account with or without a passcode." Cost to weigh: any limit lets someone who knows the password use it up and delay the real player. Optional, and it differs from D-PC8, so the owner confirms: "GIVEN the account was logged in to since the player's last real-profile login WHEN the player next opens the real profile THEN a notice lists those logins, wording `[OWNER INPUT]`, without describing the clean profile." The owner decides what happens after `[OWNER INPUT]` wrong passcodes in a row: a visible lock shows that a passcode exists; a silent one delays the real player.

**H-06 · Three wrong passcodes at withdrawal: "suspect or banned TBD"** · AC-P5.3 (page 16)
- Problem: the result is undecided, and "suspect" and "banned" are two different results. The title says "valid passcode 3 times"; the body says invalid.
- Why it matters: from a session the player left open, someone else gets the player's account banned in three taps. A player who mistypes does it to themselves. It cannot be built or tested while it says TBD.
- Suggested fix: "GIVEN the withdrawal passcode prompt WHEN the user enters a wrong passcode `[OWNER INPUT]` times in a row THEN the passcode prompts are paused (the one shared rule in H-14) for `[OWNER INPUT: period]` AND the message `[OWNER INPUT]` is shown AND login, balance, play and deposit are not affected AND the account is not banned." Also state when the count returns to zero and how the player recovers (`[OWNER INPUT]`). Retitle: "invalid passcode `[N]` times in a row".

**H-07 · Decoy mode stops only games, deposit and withdraw** · AC-P4.5 (pages 14 to 15)
- Problem: nothing is said for claiming a promotion or reward, VIP actions, the referral page, changing the password, the phone number or the bank account, opening a complaint, or the passcode setting. Differs from D-PC9.
- Why it matters: if those actions work in decoy mode, the person holding the phone can change the real account from inside it, or meet real data.
- Suggested fix: rewrite AC-P4.5 as "GIVEN decoy mode is active WHEN the user taps any action that starts play, moves money, grants value or changes the account THEN the one maintenance message `[OWNER INPUT: text]` is shown AND nothing is changed on the account." Add the list of actions as examples.

**H-08 · What decoy mode shows for the passcode itself is not written** · BR #05 (page 3), AC-P1.1, AC-P1.4, AC-P2.1: nothing found for decoy mode
- Problem: the profile page shows "setup passcode" when none is set and "change passcode" when one is set. S4 does not say which one decoy mode shows, whether the nudge appears there, or where "forgot passcode" sits.
- Why it matters: a "change passcode" button, a "forgot passcode" link, or a nudge that is missing where a new account would get it, each tell the onlooker the account is not new.
- Suggested fix: "GIVEN decoy mode is active THEN the profile page and the nudge behave as for an account with no passcode. WHEN the user starts setup there THEN the maintenance message is shown AND nothing is saved." "Decoy mode keeps its own nudge count under the rule of H-18; it is the one thing remembered from decoy mode." On 'forgot passcode': a player who forgot the passcode can reach only the login form or decoy mode. An entry in decoy mode is a tell, so the owner chooses between the login form, shown the same for every account (H-01), and support only: `[OWNER INPUT]`.

**H-09 · The reset story is unfinished** · US-P3 (pages 10 to 12)
- Problem: the story is marked "TBD" and stops when the code modal is displayed. Missing: a right code, a wrong code, an expired code, resend, a limit on requests, entering the new passcode, success. Two ids are used twice (AC-P3.1 and AC-P3.2). One criterion is titled "via SMS OTP" and its body is Telegram.
- Why it matters: a reset with no end state cannot be built or tested, and defects cannot be traced to an id.
- Suggested fix: renumber to AC-P3.1 SMS, AC-P3.2 Telegram, AC-P3.3 option disabled, AC-P3.4 contact CS. Add, after the owner settles H-01: "GIVEN the code modal WHEN the code is right and entered within `[OWNER INPUT]` THEN the next step of the reset is shown"; "WHEN the code is wrong THEN `[OWNER INPUT: text]` is shown AND `[OWNER INPUT]` tries remain"; "a new code cancels the old one"; "at most `[OWNER INPUT]` requests per `[OWNER INPUT: period]`"; "GIVEN the new-passcode step WHEN two matching 6-digit values are confirmed THEN the new passcode replaces the old one AND `[OWNER INPUT: text]` is shown."

**H-10 · Support has no rule** · AC-P3.1 "Contact CS" (page 12); nothing else found in sections 1 to 3
- Problem: the only line is "the live-chat windows shall be opened". S4 does not say what support checks before it resets a passcode, or what it answers to a player who mistyped and sees 0 đ and no history.
- Why it matters: the owner's design sends every player who meets the clean profile to support (D-PC8). The person holding the phone can open the same chat. Without a rule, support is the way around the passcode, or it tells the wrong person that a passcode exists.
- Suggested fix: add a business rule Rule: "Until identity is confirmed by `[OWNER INPUT: method]`, support never resets a passcode, never confirms that one exists, and in a chat opened from decoy mode gives only `[OWNER INPUT: one fixed line]`. After identity is confirmed, support explains case by case (D-PC8). A reset by support takes effect after `[OWNER INPUT]`." Add: "GIVEN the player no longer has the verified phone WHEN they ask support for a reset THEN `[OWNER INPUT]`."

### 4.2 Major holes

**H-11 · The list of what looks new is incomplete** · BR #05 (page 3)
- Problem: eight items are listed. Not named, where the product has them: saved bank accounts, cards or crypto addresses; personal details (name, phone, email); the verification tier; past support chats; recently played or favourite games; the invited-friends list; login or device history; whether a withdrawal password exists.
- Why it matters: one real item on screen ends the benefit.
- Suggested fix: put a rule above the list: "In decoy mode every screen shows what a newly created account shows. Only `[OWNER INPUT: for example the username]` stays real." Keep the list and add one line per item above with its state `[OWNER INPUT: shown empty / hidden]`.

**H-12 · "Each time they log in" is not defined** · BR #04 (page 3), US-P4
- Problem: nothing says whether the passcode is asked when the app is reopened with a saved session, on a second device, or after an idle time. Nothing says what happens to other open sessions when a passcode is set, changed or reset.
- Why it matters: a real profile left open skips the passcode entirely. A session someone else holds on another device survives the player's change of passcode.
- Suggested fix: Rule: "When the passcode is set, changed or reset, every other session of the account ends." Rule: "A real profile idle for `[OWNER INPUT]` ends its session." "GIVEN a saved session WHEN the app is reopened THEN the passcode is asked `[OWNER INPUT: yes / no]`."

**H-13 · Withdrawal criteria cover two methods and do not mention the withdrawal password** · BR #06 (page 3), AC-P5.1 to AC-P5.3 (pages 15 to 16)
- Problem: every criterion starts "withdrawal method is crypto or card", while BR #06 covers every withdrawal. The existing withdrawal password is not mentioned (D-PC4). AC-P5.2 is titled "valid" and its body is invalid. No criterion says the request is not created on a wrong passcode.
- Why it matters: a method outside the two could pay out with no passcode; the team does not know whether a withdrawal asks one secret or two.
- Suggested fix: change the precondition to "GIVEN the passcode is set AND the user submits a withdrawal by any method". Add to BR #06: "The passcode is asked in addition to the withdrawal password; order `[OWNER INPUT]`." Rewrite AC-P5.2: "WHEN the user enters a wrong passcode THEN `[OWNER INPUT: text]` is shown AND no withdrawal request is created AND the balance is unchanged." Add: "GIVEN no passcode is set WHEN the user submits a withdrawal THEN the passcode is not asked."

**H-14 · No limit on tries when changing the passcode** · AC-P2.3 (pages 8 to 9)
- Problem: the current passcode can be guessed without limit in the change modal.
- Why it matters: from an open real profile, a right guess gives the passcode away and lets it be replaced.
- Suggested fix: one shared rule for H-06, H-14 and H-17. Rule: "Every passcode prompt in the real profile (withdrawal, change, turn off, cancel a reset) shares one count of wrong tries. GIVEN any of these prompts WHEN the passcode is wrong `[OWNER INPUT]` times in a row THEN all of these prompts are paused for `[OWNER INPUT: period]` AND nothing else on the account is affected AND the account is not banned."

**H-15 · Changes to the bank account, password and phone number are not mentioned** · sections 1 to 3: not found
- Problem: S4 does not say whether these changes ask the passcode. D-PC10 records that they do not.
- Why it matters: a changed phone number receives every later reset code; with H-01 that hands over the account. A changed bank account redirects the next withdrawal. Without a statement the team builds it by guess.
- Suggested fix: state the rule under scope: "Changing the bank account, the login password or the phone number does not ask the passcode (D-PC10)." Add: "GIVEN the phone number, the password or the bank account was changed THEN a passcode reset is blocked for `[OWNER INPUT: period]`." (PRD OQ-25 asks this for the phone number only.)

**H-16 · The player is never told that the passcode was set, changed or reset** · sections 1 to 3: not found
- Problem: no criterion sends any notice to the player.
- Why it matters: with H-02 and H-01, the player is shut out of their own data and has no cue.
- Suggested fix: the owner chooses the channel, and each has a cost. A notice inside the app is not seen by a player who lands in decoy mode, where notifications are empty (BR #05). A message outside the app arrives on the phone the other person may hold and shows that the account has a passcode; the owner also says whether it is exempt from H-21. "GIVEN a passcode was set, changed, reset or turned off WHEN the change is saved THEN the player is told through `[OWNER INPUT: channel]` in words that do not describe the clean profile." (PRD OQ-24.)

**H-17 · Turning the passcode off is absent** · BR #01 (page 3), US-P1, US-P2
- Problem: the passcode is optional at setup and permanent afterwards. D-PC10 names turning it off.
- Why it matters: a player who no longer wants the passcode has no way out except support.
- Suggested fix: the owner confirms. If allowed, add US-P6: "GIVEN the passcode is set AND the user is in the real profile WHEN the user chooses to turn it off AND enters the current passcode THEN the passcode is removed AND login no longer needs it", plus a wrong-passcode criterion under the shared limit of H-14. If not allowed, say so under scope.

**H-18 · The nudge is defined once only** · AC-P1.1 to AC-P1.3 (pages 5 to 6)
- Problem: the nudge shows "the first time after the feature is released". Not written: whether it returns after "Setup later", what a player who registers later sees, and closing it another way (back, tap outside).
- Why it matters: one nudge that can be dismissed may not be "strongly invited" (D-PC3).
- Suggested fix: "GIVEN the passcode is not set AND the user chose 'Setup later' WHEN the user logs in again after `[OWNER INPUT]` THEN the nudge is shown again, at most `[OWNER INPUT]` times." "Closing the nudge any other way counts as 'Setup later'." "GIVEN a player registers after release WHEN they log in for the first time THEN the nudge is shown `[OWNER INPUT: yes / no]`."

**H-19 · Input rules are missing** · AC-P1.5, AC-P1.6 (pages 6 to 7), AC-P2.2 to AC-P2.4 (pages 8 to 9)
- Problem: nothing for fewer than six digits, characters that are not digits, an obvious passcode, a new passcode equal to the current one, or closing the modal part-way. AC-P1.5 does not say the passcode is saved. AC-P2.2 ends at "Then the change passcode success". AC-P1.6 fires with no press on confirm while AC-P1.5 needs one.
- Why it matters: the boundaries cannot be tested, and someone close tries an obvious passcode first.
- Suggested fix: in the setup and change modals: "WHEN fewer than 6 digits are entered THEN the confirm button stays disabled." "WHEN two matching 6-digit values are confirmed THEN the passcode is saved AND `[OWNER INPUT: text]` is shown AND the profile page shows 'Change passcode'." "The passcode is refused when it is `[OWNER INPUT: list, or 'no value is refused']`." Whether a new passcode equal to the current one is refused: `[OWNER INPUT]`.

**H-20 · No message text anywhere** · every message criterion in US-P1, US-P2, US-P4, US-P5; section 4 (page 16)
- Problem: no wording is given; section 4 points to the Figma (not checked: picture).
- Why it matters: criteria cannot be tested, and the document's own words ("decoy mode") may reach a screen, which D-PC8 does not allow.
- Suggested fix: add a message table (id, Vietnamese text, where shown) and the rule "No text shown to a player uses the word 'decoy' or explains what a wrong passcode does at login."

**H-21 · Messages outside the app are not covered** · sections 1 to 3: not found
- Problem: BR #05 empties the notifications inside the app. Nothing is said about SMS, Telegram, push or email about a payment, a win, a gift or VIP.
- Why it matters: the phone shows the activity that the clean profile hides.
- Suggested fix: "GIVEN an account has a passcode WHEN a message is sent outside the app THEN it `[OWNER INPUT: carries no amount or detail / is not sent]`." (PRD OQ-27.)

**H-22 · What happens to the real account while decoy mode is open** · BR #04, AC-P4.4 (page 14)
- Problem: not written: a deposit that arrives, a pending withdrawal, a bet that settles, while the screen shows 0 đ; and whether anything done in decoy mode is saved.
- Why it matters: a change made in decoy mode that reaches the real account is a way to alter it without the passcode.
- Suggested fix: Rule: "While decoy mode is active, nothing done in it is saved to the account, except the nudge count (H-08), and the real account keeps running unseen."

**H-23 · The objectives promise more than the rules deliver** · Overview, Objectives (page 2)
- Problem: "Reduces the risk of unauthorized access to login credentials" is not something the feature does: the passcode comes after the credentials. "Hides player activity data" is true only at login; a real profile that is already open is not hidden (IDEA-REVIEW section 2.1).
- Why it matters: the team and the business will measure the feature against a promise it does not keep.
- Suggested fix: "1. When someone close opens the account from a logged-out state, they find an empty account. 2. A person who has the login credentials cannot withdraw money without the passcode."

**H-24 · The overview lacks the basics** · Overview (page 2)
- Problem: no audience, no success measure, no assumptions, no dependencies (verified phone, SMS, Telegram link, live chat), no list of terms ("Tier 1" in AC-P3.1 is never defined). The context says transactions are deleted "unless users choose to keep their data"; no rule in S4 covers that choice, and the owner's brief of 11 November said they are wiped every 30 minutes.
- Why it matters: the team cannot judge whether the document is complete or whether the feature worked.
- Suggested fix: add Audience, Success measure `[OWNER INPUT]`, Assumptions, Dependencies, Terms. The owner confirms the deletion sentence.

**H-25 · "Out of scope: N/A"** · Overview, Scope (page 2)
- Problem: nothing is excluded, and reset (US-P3) is missing from the in-scope list.
- Why it matters: what is not excluded gets argued about at delivery.
- Suggested fix: in scope, add "Reset a forgotten passcode". Out of scope, list at least: the passcode on bank account, password and phone changes (H-15); hiding the screen while the real profile is open; turning the passcode off, if the owner decides so (H-17); any change to the withdrawal password.

**H-26 · Unexpected errors are covered for one story only** · AC-P2.5 (pages 9 to 10)
- Problem: setup, reset, login and withdrawal have no error criterion.
- Why it matters: at login, an error after a right passcode must not look like the clean profile.
- Suggested fix: "GIVEN any passcode step WHEN a network or server error occurs THEN `[OWNER INPUT: text]` is shown AND no passcode state changes AND, at login, neither profile opens."

**H-27 · Telegram and "Tier 1" appear in criteria but in no rule** · AC-P3.1, AC-P3.2 (pages 10 to 11) against BR #03
- Problem: BR #03 allows "OTP (phone verified)"; a criterion adds Telegram. "Tier 1 beyond" is not defined. A player with no verified phone and no Telegram has only support.
- Why it matters: a rule and its criterion disagree on the channels, so the team builds by guess.
- Suggested fix: add Telegram to BR #03 or delete the criterion (owner decides, with H-01). Define "Tier 1" in Terms. The owner decides what a player with no verified phone is offered `[OWNER INPUT]`; it must look the same as for any other account (H-01).

**H-32 · Other ways in are not covered** · AC-P4.2, AC-P4.3 (page 13): only "pass the login credentials"
- Problem: S4 covers a login with the credentials. Nothing is said for any other way into the account the product has, such as a login by phone code or Telegram, or the forgotten-login-password flow. Which of these the product has was not verified.
- Why it matters: any way in that skips the passcode opens the real profile without it.
- Suggested fix: Rule: "Every way into the account asks the passcode in the same way: `[OWNER INPUT: list of ways in]`. Resetting the login password does not open the real profile without the passcode."

**H-33 · A wrong password on the one login form** · follows from H-03; not found in US-P4
- Problem: no criterion says what the form answers when the password is wrong.
- Why it matters: if the answer depends on the passcode field, the form shows whether the account has a passcode.
- Suggested fix: "GIVEN any account WHEN the password is wrong THEN the same refusal `[OWNER INPUT: text]` is shown whatever is in the passcode field."

### 4.3 Minor holes

**H-28 · GIVEN-WHEN-THEN form.** AC-P1.1 starts "Given when" and has no trigger. AC-P1.2 and AC-P1.3 have no WHEN. AC-P2.1 says "the appropriate modal". AC-P4.2 writes the user's action as THEN and has three THENs. Fix: one set of preconditions, one trigger, one result that can be seen. Example for AC-P4.2: "GIVEN the passcode is set AND the credentials are accepted WHEN the user enters the right passcode THEN the real profile opens with full detail."

**H-29 · Story form.** US-P1 has no "so that". US-P4 is a statement about the system. Example for US-P4: "As a player with a passcode, I want a wrong passcode to open an empty-looking account, so that someone watching does not see my balance or activity."

**H-30 · One thing, several names.** "decoy mode" and "clean profile"; "profile page" and "account page"; "user" and "player"; "passcode" and "pass code"; "confirm button" and "update button"; "invalid", "wrong" and "NOT match"; "notification" for the nudge and "Notifications" for the data in BR #05. Fix: one term each in a Terms list.

**H-31 · Ids and small errors.** BR "#6" against "#01" to "#05"; "hisotry"; "must confirming"; "suspect" (H-06); version 1.2 appears to have no change description in the revision table (to check against the PDF); the table of contents also lists the sections of the previous version.

## 5. What the product team said

Three reviews were run separately on the same text, each without seeing the others or the PM's notes.

| Review | Angle | Result |
|---|---|---|
| Requirements | Can a delivery team build and test from this? | Revise: 7 blockers, 19 major, 4 minor |
| Protection of the real player | Can the feature be turned against the player? | Blocked: 4 blockers, 9 major, 3 minor |
| Player and support journeys | Walk every journey on paper | 3 blockers, 14 major, 5 minor |

- **All three agree** on the reset by phone code (H-01), the "suspect or banned" result (H-06), the short maintenance list (H-07), the incomplete BR #05 list (H-11), the two withdrawal methods (H-13) and the missing support rule (H-10).
- **At least two of the three** raised the missing limit on guesses (H-05, H-14), what decoy mode shows for the passcode (H-08), sessions (H-12), turning off (H-17) and messages outside the app (H-21).
- **Where the PM rated differently:** the protection review rated the separate passcode step at login (H-03) as major. The PM rates it a blocker, because it removes the benefit the owner asked for at the first screen.
- The decision numbers in section 3 were checked by the PM against `IDEA-REVIEW.md` section 5.
- H-32 and H-33 come from the independent audit of this review, not from the three reviews.

## 6. Decisions needed from the owner (round 1; all answered)

1. Reset: one phone code (S4) or the harder reset (D-PC11)? Does Telegram stay? (H-01, H-27)
2. Login: one form for every account (PRD FR-13) or a separate passcode step (S4)? (H-03)
3. What proof is asked before the first passcode is saved? (H-02)
4. Third wrong passcode at withdrawal: what happens, for how long, and how the player recovers. (H-06)
5. Limit on guesses at login, and what happens when it is reached. (H-05)
6. Maintenance message on every action (D-PC9) or on three (S4)? (H-07)
7. What the profile page and the nudge show in decoy mode. (H-08)
8. What support checks and says. (H-10)
9. Can the passcode be turned off? (H-17)
10. Is the passcode asked in addition to the withdrawal password, and for every method? (H-13)
11. How often the nudge returns. (H-18)
12. The sentence "unless users choose to keep their data". (H-24)
13. Where "forgot passcode" starts: the login form or support only. (H-08)
14. How the player is told that a passcode was set, changed or reset, and through which channel. (H-16)
15. Which ways into the account exist and ask the passcode. (H-32)
16. Every other `[OWNER INPUT]` value, by hole: what stays real in decoy mode (H-11); idle time and saved sessions (H-12); the shared limit on wrong tries (H-14); a reset block after a change of phone, password or bank account, which goes beyond D-PC11 (H-15); refused passcodes (H-19); messages outside the app (H-21); code limits and all message texts (H-09, H-20).

## 7. Suggested order of work on S4 (round 1; no longer applies)

1. The owner answers decisions 1 to 4. They change the stories most.
2. Correct AC-P4.3, the AC-P5 titles and the US-P3 ids (H-04, H-06, H-09). No decision is needed.
3. Rewrite US-P3 and US-P4 with the answers; add the support rule and the full BR #05 list.
4. Add the terms list, the message table and the scope lines.
5. Then write section 5.
