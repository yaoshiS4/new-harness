# Passcode with a clean profile: idea review

**Version 0.4 · 12 November 2026 · Author: @pm · "Update of 17 November 2026" added on 18 November 2026**

The section "Update of 17 November 2026" comes first and wins where it differs from sections 1 to 8. This file holds the PM review of the owner's idea as the owner has clarified it: the idea, the clarification and the situations the owner named (section 1), the current verdict and the business insight (2), the critique of the clarified design (3), what the product team said (4), the owner's decisions (5), the risks recorded for the owner (6) and the open questions (7). Section 8 keeps the first review, written before the clarification, as a record only. The PRD is `PRD-PASSCODE.md` in this folder. This review contains no technical design and no legal or regulatory analysis.

## Update of 17 November 2026

On 17 November 2026 the owner gave final answers on the feature. On 18 November 2026 the owner closed the remaining review points; no review point is open. Sections 1 to 8 below are the record of 11 and 12 November 2026 and are not rewritten. Where they differ from this update, this update wins. The PRD is at version 0.6 and holds the confirmed rules. PRD ids quoted in sections 1 to 8 (FR, OQ and C numbers) are those of the PRD of 12 November 2026 and do not exist in version 0.6.

### Decisions D-PC1 to D-PC11

| # | Status | What changed, and by what |
|---|---|---|
| D-PC1 | Stands | Nothing. |
| D-PC2 | Stands | Nothing. |
| D-PC3 | Stands | The owner said again that the passcode is optional. |
| D-PC4 | Stands | Nothing. |
| D-PC5 | Stands, as limited by D-PC9 | Nothing new. |
| D-PC6 | Superseded by D-PC9, as before | Nothing new. |
| D-PC7 | Superseded by D-PC9, as before | The phone number cannot be changed on any account, so the phone part no longer applies. |
| D-PC8 | Stands | Confirmed: the clean profile is never described to players, and support explains it case by case. |
| D-PC9 | Stands | Confirmed on 17 November 2026: nothing done in the clean profile is saved, "Setup passcode" included. |
| D-PC10 | Overridden in part | "Never at login" stands. "Before every withdrawal request" is overridden: the passcode is asked at a withdrawal by crypto or card only, and bank withdrawals are exempt. Turning the passcode off is not offered. The phone part no longer applies. Added by the owner: wrong passcodes at login and at the change screen are not limited and do not share a count; wrong passcodes in a row at withdrawal lead to a ban, lifted by support. |
| D-PC11 | Overridden | A forgotten passcode is reset by a code sent by SMS or Telegram to the verified phone, otherwise through support, by support's own check. The third proof, the waiting period, the notice with its cancel step, the pause on withdrawals and the block after a password reset no longer apply. |

Other answers that change this review:

- The passcode step is shown only to accounts that have a passcode. The PM default of a passcode field for every player is dropped.
- An account is logged in on one device at a time; a new login ends the other session.
- Every account has a phone number from sign-up, and it cannot be changed. An account whose phone is not verified must verify it before it uses any service.
- Setup asks only for the 6 digits, twice.
- The player is not told when a passcode is set, changed or reset.

### Risks RK-1 to RK-15

The owner's answers are final, and no confirmation by name is pending. The parts no answer covers (RK-5, RK-6, RK-8, RK-14 and the password part of RK-13) stay recorded as written in section 6; none is a question for the owner. Each risk in section 6 stands as follows.

| Risk | Status | Note |
|---|---|---|
| RK-1 | Answered | The clean profile is never described to players; a player who meets it asks support, and support explains case by case. |
| RK-2 | Accepted | Wrong passcodes at login are not limited. The part about using up the login limit no longer applies: the PRD has no such limit. |
| RK-3 | Answered | D-PC9 stands, confirmed by the owner. The risk follows from it and is unchanged. |
| RK-4 | No longer applicable | The reset with three proofs and a waiting period is replaced (D-PC11 overridden). The new reset is the owner's own design. |
| RK-5 | Recorded | No answer covers it. |
| RK-6 | Recorded | No answer covers it. |
| RK-7 | Answered | D-PC9 stands, confirmed by the owner. |
| RK-8 | Recorded | No answer covers it. |
| RK-9 | Accepted | Accepted by the owner's answers of 17 November 2026. |
| RK-10 | Answered | It follows from D-PC9, which stands. |
| RK-11 | Accepted | Accepted by the owner's answers of 17 November 2026. |
| RK-12 | Accepted | Accepted by the owner's answers of 17 November 2026. |
| RK-13 | Answered in part | The phone part no longer applies: the phone number cannot be changed. The bank part is answered: a bank withdrawal goes only to an account in the holder's name. The password part is covered by no answer. |
| RK-14 | Recorded | No answer covers it. |
| RK-15 | Recorded | No answer covers it. Product default in the PRD: messages outside the app are sent as today. |

## 1. The idea (owner, 11 November 2026)

### 1.1 The brief

The owner's brief, word for word (S1):

> "We need to secure the user information once they participate the platform, so we need to engage them to setup their own passcode. The context is for now, user transaction such as deposit, withdraw, betting is wiped out automatically every 30 mins, but the other information such as VIP progress, gift received... other action history still appear on the account once they logged in. That's why we come with the idea that when user login, they are required to input their passcode as well; if passcode is valid, they will access as normal; if passcode invalid they can still access but all the profile information is clean as the new account just created. Also they can use the passcode to confirm withdraw request as well. This idea is inspired by the private space of Xiaomi phone with 2 different profiles."

Summary:

- Today a player's deposit, withdrawal and betting records are removed from the account automatically every 30 minutes. VIP progress, gifts received and other action history stay visible after login.
- The owner wants players to set a personal passcode.
- At login the player enters the passcode as well. A valid passcode opens the account as normal. An invalid passcode still opens the account, but every part of the profile looks like a newly created account.
- The same passcode confirms a withdrawal request.
- The inspiration is the "private space of Xiaomi phone": two profiles on one device.

### 1.2 The owner's clarification, word for word (S12)

- "Your comment is "They will read this as "bị bùng". The product cannot say "wrong passcode" without revealing the private profile". That the crucial point that we want to be, this feature is not public information about clean profile when they input the invalid passcode. In case user facing the clean profile they will ask the customer support, the CS team will explain case by case and that what we want. The purpose of the clean profile which mean we want in case real user put in the sensetive sistuation, they can input the wrong passcode and show clean profile, they can denided thay they only create account and no betting"
- "Focus on the passcode, they can create passcode, if forget they can reset but can't let the reset passcode easy as reset password. Think more what convicence for user such as send OTP to SMS or something else ways to reset passcode."
- "By invalid passcode case and show clean profile, user can't click on the game to play, can't deposit, can't withdraw...everytime they click on it, must show the under maintainance as well."
- "Only way to say passcode input wrong is withdrawal, need confirm passcode before withdraw request is action."

What the clarification settles:

- The empty account on a wrong passcode is the purpose of the feature, not a side effect. A player in a sensitive situation enters a wrong passcode on purpose and can say they only created an account and never bet.
- The behaviour is not public. Nothing in the app explains it. A player who meets the clean profile asks support, and support explains case by case.
- In the clean profile the player cannot play, deposit or withdraw. Every such tap shows a maintenance message.
- A wrong passcode is said only at the withdrawal confirmation, and the passcode is confirmed before every withdrawal request. D-PC10 adds the steps that change or turn off the passcode itself.
- A forgotten passcode can be reset, but the reset is harder than the password reset.

### 1.3 The situations the owner named (S14, 12 November 2026)

The owner's words: "this can be change context to sensitive account such as in public area, or wife check phone".

The two situations, as the PM reads them:

- **A public place:** the player opens the app where other people can see the screen.
- **A spouse checks the phone:** someone close holds the player's phone and may know the login password.

## 2. PM verdict

Build it as the owner clarified it, and be clear about what it does: **the clean profile, the privacy half of the feature, acts at the login form and nowhere else.** The passcode also confirms withdrawals and guards its own change; that half protects money, not privacy. The clean profile gives privacy when the account is opened from a logged-out state by someone other than the player, or by the player while watched. It gives none while the private profile is already open. Section 2.1 walks the two named situations; the short answer is that "spouse checks the phone" is served when the app is logged out, and "a public place" is mostly a different job that this feature does not do.

The deniability purpose is coherent, and the four decisions D-PC8 to D-PC11 make one consistent design: silent at login, one maintenance message on every action, an honest "wrong passcode" only where money leaves and where the passcode itself is managed, and a reset the phone alone cannot complete.

The first review recommended replacing the silent empty account with an honest lock, and said it could be built only with safeguards. That reading is withdrawn: the owner has stated it is the intended behaviour (S12, D-PC1, D-PC8). The critique in section 3 does not ask whether to keep the clean profile. It rates what the clarified design still costs.

Brutally honest, three costs stay large and the design does not remove them:

1. **Support carries the feature.** Every mistype by a real player ends in a support contact (RK-1), and support is also where someone pretending to be the player can get the explanation (RK-8). How support confirms identity is not decided (PRD OQ-20), and neither is what support does for a lost phone (PRD OQ-6). In the PM's view the feature is not ready to run until both are answered.
2. **The maintenance message is a tell and is not true.** A new account can play and deposit; the clean profile cannot, and its maintenance never ends (RK-3, RK-7). The deniability holds at a glance, not against someone who taps around or checks on a second phone.
3. **Silence limits the benefit.** Because nothing explains the feature, few players will know they can use it in a sensitive situation; once players talk, an empty account under maintenance is known to mean "has a passcode" (RK-9).

The risks in section 6 are recorded for the owner. Their status after the owner's answers of 17 November 2026 is in the update at the top; no confirmation by name is pending.

### 2.1 Business insight: where the feature works and where it does not

The product team walked the two situations in section 1.3 against the PRD on 12 November 2026. Statements about how people behave are PM assumptions and are marked.

**The job in each situation**

| Situation | What the player is trying to do | Is the clean profile the right tool? |
|---|---|---|
| A public place | Keep using the app without people nearby seeing the balance and the activity. | **Mostly no.** The clean profile cannot play, deposit or withdraw (D-PC9), so it hides the account only by stopping the player from using it. The job is hiding what is on the screen while playing, or leaving the private profile fast; the PRD has no requirement for either (PRD OQ-21). |
| A spouse checks the phone | The person holding the phone opens the account and finds nothing about the player's activity. | **Yes, when the app is logged out.** Not when the private profile is already open. |

**Step by step**

| # | Moment | What the PRD gives | Result |
|---|---|---|---|
| 1 | The spouse opens the app, logged out, knows the password, and leaves the passcode field empty. | The clean profile, with no message (FR-17). The login form is the same for every account (FR-13). | **Served.** This is the case the design fits best. |
| 2 | The spouse asks the player to log in and watches. | The login behaves the same for a right and a wrong passcode. The player types a wrong passcode or leaves the field empty. | **Partly served.** It depends on the player knowing this works, and nothing in the app says so (D-PC8, RK-9, PRD OQ-22). |
| 3 | The spouse then taps a game or the deposit page. | The maintenance message C-16 (FR-93, FR-94), with no end time (D-PC9). | **Holds at a glance only** (RK-3). |
| 4 | The spouse picks up the phone while the private profile is open. | Only the session ending after an idle time, and that time is not set (FR-22a, PRD OQ-3). | **Not served** (RK-11). The PM assumes this is a common moment for a check. |
| 5 | In a public place, someone comes close while the private profile is open. | The only way out is Đăng xuất in the account menu, then a full login (FR-108). | **Not served** (RK-11). |
| 6 | In a public place, the player logs in to the clean profile on purpose, or wants to keep playing unseen. | An ordinary login and an empty account; the clean profile cannot play (FR-93). | **Private, but the player cannot play** (PRD OQ-21). Getting back takes a log-out and a full login. |
| 7 | The browser on the phone has saved the login password, or offers to save the passcode. | The product itself never remembers or pre-fills the passcode (FR-20). What the browser does is not covered. | **Open** (RK-14, PRD OQ-26). |
| 8 | Things on the phone outside the app. | Yaobet's own messages to a player with a passcode carry no balance, amount, win, gift or VIP detail (FR-59), but a message about a payment, a win, a gift or VIP is still sent and asks the player to log in (FR-86). Bank SMS and browser history are outside the product. | **Partly served.** The message itself shows there is activity (PRD OQ-27). |

**What the person holding the phone can do to the player**

This is the reverse of the situation. In the PM's view it is the most serious finding of this review.

1. **Set the passcode first.** On an account with no passcode, setup needs only the password and a code sent to the phone in hand (FR-63, FR-64). The real player then lands in the clean profile with no cue. The PRD defines a message to the player for a completed reset only (C-34), not for a first setup, a change or a turn-off (RK-12, PRD OQ-24).
2. **Reset the passcode.** When the account has no withdrawal password, the third proof is the saved bank account number (FR-131). The PM assumes a spouse may know it. Password, SMS code and that number then complete a reset (RK-4, PRD OQ-23).
3. **Change the account from an open private profile.** Changes to the bank account, the password and the phone number ask for no passcode (FR-127, D-PC10). They rely on the withdrawal password, which an account may not have. A changed phone number then receives later reset codes (RK-13, PRD OQ-25).
4. **What stays protected.** A withdrawal still needs the passcode. Changing or turning off the passcode still needs the passcode.

**What this means for the business**

- **Who gains:** a player whose phone or login password is known to someone close (PRD section 5). The documents do not yet say which persona in the business context this is; that is an open question (PRD OQ-28).
- **What the business gains:** players who feel safe keeping an account on a shared or checked phone. How that is measured is not decided (PRD OQ-10).
- **What it costs:** every mistype is a support contact (RK-1); every player sees one more field at login; the maintenance message is not true (RK-7); support becomes the place where identity matters most (RK-8).
- **The honest size of the promise:** "a glance at a logged-out app finds an empty account". Not "the account cannot be found out". The requirements and any later wording to players should stay inside the first sentence.

**PM recommendation, for the owner to decide**

1. Decide whether "a public place" is in scope. If it is, it needs its own requirement: a fast way out of the private profile, or asking the passcode again when the player comes back to the app (PRD OQ-21). The clean profile does not do this job.
2. Set the idle time (PRD OQ-3). Until it is set, an open private profile has no privacy protection at all.
3. Decide how the real player learns that a passcode was set, changed or turned off (PRD OQ-24). Without it, the feature can be turned against the player it is for.
4. Decide whether a passcode needs a withdrawal password first (PRD OQ-23).
5. Decide how a player who needs the clean profile learns it exists (PRD OQ-22). Silence everywhere protects the secret and also hides the benefit.

## 3. Brutally honest critique of the clarified design

Points 1 to 11 are the points of the first review, each with its position after the owner's clarification. Points 12 to 16 come from the clarification itself. The rating is the PM's rating of what remains.

| # | Point | Position after the owner's clarification | What remains | Rating |
|---|---|---|---|---|
| 1 | A real player who mistypes the passcode sees a 0 đ balance and an empty account, and the app does not say "wrong passcode". | **Intended by the owner** (S12, D-PC8, D-PC10). The silence is what makes the deniability work. Support explains case by case. | Every mistype is a support contact. Until the player reaches support they may read 0 đ and maintenance on withdraw as a blocked payout (RK-1). Support volume and cost are not measured. | High, known cost |
| 2 | The clean profile tells a guesser whether a guess was right: empty means wrong, full means right. A visible lockout would reveal that a private profile exists. | **Not changed by the clarification.** The PRD keeps no wrong-passcode message and no passcode lockout at login, and a login frequency limit that is the same for every account. | A patient guesser who knows the password can test passcodes one login at a time, and can use up the limit to delay the real player (RK-2). | Critical, open |
| 3 | The idea mixes two jobs: privacy from someone close, and security against someone taking the money. | **Settled by D-PC2:** both. The clean profile serves privacy; the withdrawal confirmation serves security. | Nothing to decide. | Settled |
| 4 | A clean profile that can deposit, bet or withdraw needs a second wallet. A clean profile that cannot looks unusual to anyone who tries. | **Settled by D-PC9:** it cannot act. As PM defaults, there is one wallet and new-player offers are per player, not per profile. | The second half stays true: it looks unusual to anyone who taps (point 12, RK-3). | Settled; cost in point 12 |
| 5 | The clean profile is believable at a glance only. Things outside it give it away: bank and deposit SMS on the same phone, the username, a linked bank account, invited friends, past support chats, a passcode step that only some accounts show. | **Partly answered in the PRD:** the login form looks the same for every player (FR-13); the clean profile shows no invited friends, no linked bank account and no past support chats (FR-28, FR-29b, FR-35). | SMS from the bank on the same phone, and anything else outside the app, are beyond what the feature can change. The username and the masked phone number stay visible (FR-29a, FR-29c). | High, open |
| 6 | A forgotten passcode has no good answer: any recovery path also works for whoever holds the phone. | **Answered by D-PC11:** password + SMS code + a third proof the phone alone cannot give + a waiting period the real player can cancel. | The weak points of that reset (RK-4), and a lost phone: what support then does is not defined (PRD OQ-6, OQ-20). | High, partly open |
| 7 | It does not protect a player whose phone is already unlocked and logged in, or a player who is forced to log in while someone watches. | **Half answered by the purpose itself:** a player made to log in while watched can enter a wrong passcode and show the clean profile (S12). | An already logged-in private profile is not protected. A player can also be forced to give the right passcode (RK-5). | Medium, open |
| 8 | Xiaomi Second Space is not this pattern: each space has its own valid passcode, and no source says a wrong passcode opens a decoy (S6, third-party source). A shipped pattern with the same effect is the passphrase wallet of the Trezor hardware wallet, where a typo opens a different, empty wallet (S4). | **A note on the inspiration, not an objection.** | Nothing to decide. | Note |
| 9 | A second secret at every login adds time to the daily loop for mobile players. | **Not changed by the clarification.** The passcode is optional (D-PC3), so only players who set one type it; every player sees the field (FR-13). | The cost is not measured. | Medium, open |
| 10 | Support agents cannot tell which profile a caller should see, and a caller can pretend to be the player. | **Now the centre of the design:** the owner wants support to explain case by case (S12). The PRD lets an agent explain only after identity is confirmed, and gives only one fixed line (C-30) in a chat opened from the clean profile (FR-62, FR-146, FR-147, FR-148). | The identity method is not decided (PRD OQ-20). Until it is, support is either the leak (RK-8) or cannot help the real player. | Critical, open |
| 11 | A brand seen as "the betting app that helps you hide it from your family" carries a dignity and trust cost. | **Lowered, in the PM's view, by D-PC8:** the app never presents the feature this way. | Word of mouth can still carry it (RK-6, RK-9). | Medium, recorded |
| 12 | Maintenance on every action is not how a new account behaves. On a second phone, or in a logged-out visit, games work; the maintenance never ends. | **Owner decision D-PC9.** It also differs from "a total brand new account" in D-PC5; the owner's newer statement wins. | The deniability holds at a glance only (RK-3). | High, recorded |
| 13 | The maintenance message is not true. It departs from the money-truth rule (S3) further than the 0 đ balance. | **Owner decision D-PC9.** | The owner's confirmation by name (RK-7). | High, recorded |
| 14 | Because nothing explains the feature, few players will know the deniability use exists. | **Owner decision D-PC8**, against the PM recommendation "told once inside setup". | Low use of the main benefit; once players talk, an empty account under maintenance becomes a known sign (RK-9). | High, recorded |
| 15 | A real maintenance and the clean profile look the same to the real player. | **Follows from D-PC9.** | A mistyping player may wait for a maintenance that is not happening (RK-10). | Medium, recorded |
| 16 | The phone-only chain: a password reset by SMS, then a passcode reset by SMS. | **Answered by D-PC11:** the third proof, and a block on a passcode reset for a period after a password reset. | The remaining weak points are in RK-4. The periods and limits are owner input. | Medium, partly open |

## 4. What the product team said

Four reviewers looked at the idea independently on 11 November 2026: product strategy (pre-mortem), trust and safety, UX, and prior-art research. The product team then reviewed the owner's clarification. This section gives their findings that apply to the clarified design; their first recommendation is in section 8.

- Support becomes the leak unless identity is confirmed first, and a chat opened from the clean profile gets only the fixed line (PRD FR-146, FR-147, FR-148, OQ-20).
- Support must never reset a passcode in chat. The PRD defines no support-assisted reset yet; any such reset would need identity confirmed by the owner's method and could never happen in a chat opened from the clean profile (PRD OQ-6, OQ-20).
- One maintenance message, shown at the tap only, with no end time.
- A player needs to be told "wrong" when managing the passcode, so the passcode steps and the withdrawal confirmation say it (D-PC10).
- UX found no safe design for a "set a passcode" entry inside the clean profile.
- Research found: Android Private Space has no recovery for a forgotten code (S5); Edge wallet's "Duress Mode" is a shipped example of a decoy account opened by a separate PIN (S8); in Vietnam, MoMo uses a 6-digit PIN set by the user (S7).
- On the two situations the owner named (S14): the clean profile acts only at login; it fits a logged-out check by someone who knows the password, and does not protect a private profile that is already open (section 2.1, RK-11).
- Trust and safety raised the reverse case: the person holding the phone can set or reset the passcode, or change the account, against the real player (section 2.1, RK-12, RK-13).
- No user story in the PRD covers the public place, someone coming close, or a watched login; these wait for the owner (PRD OQ-21, OQ-22).
- Reset options considered for a forgotten passcode:

| Option | Convenience | Abuse resistance |
|---|---|---|
| SMS code alone | Very easy | Weak: whoever holds the phone resets it |
| SMS code + login password | Easy | Weak: the same person may have both (PM assumption) |
| SMS + password + withdrawal password | One more step the player already knows | Better: the phone alone cannot give it |
| + waiting period with cancel | Slow, but the real player can stop it | Helps only if the real player logs in to the private profile during the wait and sees the notice; the reset-code SMS does not say what it is for, and the reset-completed SMS arrives after the passcode has changed. |
| Support-assisted | Slow and manual | Depends on how identity is confirmed (OQ-6, OQ-20) |
| Full number of the saved bank account | Easy if the player has one | Better than the phone, but not every account has one |
| Email code | Easy if the account has an email | Weak: the inbox may be open on the same phone (PM assumption) |

The owner chose (D-PC11): login password + SMS code + a third proof (the withdrawal password, or the saved bank account number if the account has none) + a waiting period with cancel, withdrawals paused, the same ending text for every account, a block after a recent password reset, and support for a lost phone. The PM defaults inside that choice are pausing withdrawals after the reset and not during the wait, asking the full bank account number, the order of the steps, the single third-proof field asked in one identical step for every account, the reset code by SMS and the same third proof again, the entry "Đã có mã đặt lại", the SMS wording, that tries and requests are limited (the numbers are owner input), and the support link on the phone-code step; what support then does for a lost phone is not defined yet (PRD OQ-6, OQ-20).

## 5. Owner decisions (11 November 2026)

| # | Question | PM recommendation | Owner decision |
|---|---|---|---|
| D-PC1 | Direction | Honest lock (PM and all three product reviewers) | **Clean profile as proposed.** A wrong passcode opens the clean profile. The PRD adds safeguards and records the risks. |
| D-PC2 | Who the feature protects against | Both | **Both:** someone close who can open the account, and someone who wants to take the money. |
| D-PC3 | Mandatory or optional | Optional, strongly invited | **Optional, strongly invited.** |
| D-PC4 | The passcode and the existing withdrawal password | Replace | **A separate secret.** The passcode does not replace the existing withdrawal password. |
| D-PC5 | What the clean profile does when the player acts in it | Log in again screen for protected actions | **The clean profile never asks the player to sign in again.** It shows a 0 đ balance and no transactions, as a brand new account. Owner's words: "Clean profile: no ask login again, it must be show empty balance, no transcaction as a total brand new account". |
| D-PC6 | A deposit started in the clean profile | Same as the owner decision | **Superseded by D-PC9.** A deposit cannot complete. The deposit page opens and ends with a neutral message that deposits are temporarily unavailable. No money moves. |
| D-PC7 | A change to the password, phone number or bank account started in the clean profile | Same as the owner decision | **Superseded by D-PC9.** The change cannot complete. The pages open; saving ends with a neutral message. |
| D-PC8 | Does anything in the app explain what a wrong passcode does? | Told once inside setup | **Silent everywhere.** No screen, help text, invitation or message explains what a wrong passcode does at login. Setup only says the passcode protects the account; also saying when it is asked and to remember it is a PM default. A player who meets the clean profile contacts support; support explains case by case. Override of the PM recommendation. |
| D-PC9 | What the clean profile does when the player acts in it | Same as the owner decision | **One maintenance message on every action.** Browsing stays normal. Every tap that would start play, move money, grant value or change the account shows one maintenance message, at the tap, with no end time. Replaces the two neutral messages of D-PC6 and D-PC7. |
| D-PC10 | Where a wrong passcode is said | Same as the owner decision | **Never at login.** It is said at the withdrawal confirmation, and when changing or turning off the passcode itself (and, as a PM default, when cancelling a reset). The passcode is confirmed before every withdrawal request is made. Changes to the bank account, the password and the phone number do not ask for the passcode; the existing withdrawal password still covers them. |
| D-PC11 | How hard a passcode reset is | Same as the owner decision | **Harder than the password reset.** The login password, a code by SMS to the registered phone, a third proof the phone alone cannot give (the withdrawal password, or the saved bank account number if the account has none; asking the full number is a PM default), and a waiting period. Withdrawals are paused; pausing them after the reset, and not during the wait, is a PM default. The real player can cancel. The same ending text for every account. A recent password reset blocks a passcode reset for a period. A lost phone goes to a support-assisted fallback. The PM defaults inside this decision are the order of the steps, the single third-proof field, the reset code by SMS, the entry "Đã có mã đặt lại", the SMS wording, that tries and requests are limited (the numbers are owner input), and the support link on the phone-code step; what support then does for a lost phone is not defined yet (PRD OQ-6, OQ-20). |

D-PC1 overrides the PM and reviewer recommendation and the money-truth rule (SOT §6 rule 12) for the clean profile only. It is recorded here under SOT §6 rule 10. D-PC9 goes further: the clean profile shows a maintenance message that is not true (RK-7). D-PC9 also differs from "a total brand new account" in D-PC5: a new account lets the player play and deposit, the clean profile does not. The owner's newer statement wins; the parts of D-PC5 that stay are the 0 đ balance, the empty records, and no sign-in prompt.

Safeguards that stay in the PRD because of D-PC1 and D-PC4 to D-PC11 (all PM defaults unless marked as an owner decision):

1. One wallet. The clean profile never holds or moves money.
2. The login form looks the same for every player, with or without a passcode. Withdrawn on 17 November 2026: the passcode step is shown only to accounts that have a passcode (H-03).
3. No wrong-passcode message at login (owner decision, D-PC10), and no lockout tied to a wrong passcode. A login frequency limit applies to every account in the same way. The login frequency limit is withdrawn on 17 November 2026: wrong passcodes at login are not limited (H-05).
4. Honest withdrawal confirmation: a wrong passcode is said plainly there (owner decision, D-PC10), with a limit on tries. Since 17 November 2026 the limit is a ban after wrong passcodes in a row, lifted by support (H-06), and it applies to withdrawals by crypto or card only (H-13).
5. New-player offers and self-set limits are per player, not per profile.

Safeguards withdrawn because of D-PC8: the setup explanation of the empty account, the rehearsal and the private mark. Safeguard withdrawn because of D-PC10: the passcode on changes to the bank account, the password and the phone number.

## 6. Risks recorded for the owner with D-PC1 and D-PC5 to D-PC11

These risks are recorded for the owner as written on 12 November 2026. Their status after the owner's answers of 17 November 2026 is in the update at the top; no confirmation by name is pending.

| # | Risk that remains after the safeguards |
|---|---|
| RK-1 | A mistyping player sees 0 đ and a maintenance message on withdraw, with no cue on screen. They may read it as a blocked payout. Only support can help. |
| RK-2 | A patient guesser can still test passcodes one login at a time. The login frequency limit slows this; it does not stop it. Someone who knows the password can also use up the limit and delay the real player's next login. |
| RK-3 | Maintenance on every action is not how a new account behaves. On a second phone, or in a logged-out visit, games work; the maintenance never ends. |
| RK-4 | (a) A person with the password, the phone and the third proof can reset the passcode and reach the private profile; the bank account number may be readable from banking SMS on the same phone (PM assumption). (b) After a completed reset the real player's old passcode silently opens the clean profile, and the only route back is support. (c) The wait protects only if the real player logs in to the private profile during the wait and sees the notice; the reset-code SMS does not say what it is for, and the reset-completed SMS arrives after the passcode has changed. (d) A person holding only the password can use up the reset-request and SMS limits or close the reset entry for a period, and a real player at the limit sees the usual ending (C-22) although no code will come; the route is then support. |
| RK-5 | A player forced to log in can be forced to give the passcode. |
| RK-6 | The brand cost in critique 11. |
| RK-7 | Every action in the clean profile shows a maintenance message that is not true. This departs from the money-truth rule (S3) further than the 0 đ balance. |
| RK-8 | Support becomes the way to unmask a player: someone pretending to be the player can get the explanation. Support volume and cost are not measured. |
| RK-9 | Because nothing explains the feature, few players will know they can use it in a sensitive situation. Once players talk, an empty account under maintenance is known to mean "has a passcode". |
| RK-10 | A real maintenance and the clean profile look the same to the real player. |
| RK-11 | The clean profile acts only at login. A private profile that is already open is not protected when someone picks up the phone or comes close in a public place; the idle time is not set (PRD OQ-3, OQ-21). |
| RK-12 | A person holding the phone who knows the password can set a passcode on an account that has none. The real player then lands in the clean profile with no cue, and no message tells them a passcode was set, changed or turned off (PRD OQ-24). |
| RK-13 | From an open private profile, the bank account, the password and the phone number can be changed without the passcode (D-PC10). An account may have no withdrawal password, and a changed phone number receives later reset codes (PRD OQ-23, OQ-25). |
| RK-14 | The browser may save the login password or offer to save the passcode; the PRD covers only what the product itself remembers (PRD OQ-26). |
| RK-15 | A message from Yaobet about a payment, a win, a gift or VIP is still sent to a player with a passcode, without detail. The message itself shows there is activity (PRD OQ-27). |

## 7. Questions still open for the owner

The PRD, version 0.8, carries the defaults; no question is open.

## 8. Record of the first review

This section is a record only. It was written before the owner's clarification (section 1.2) and is not the current position; sections 2 to 4 are.

- **First PM verdict:** the goal is right; the passcode as a withdrawal confirmation is a clear win; the clean profile on a wrong passcode was called the risky half because it works against the money-truth rule (S3: SOT §6 rule 12); it could be built, but only with safeguards.
- **First product-team verdict:** all three product reviewers said build with changes: keep the passcode and the withdrawal confirmation, and replace the empty profile with an honest lock that says "wrong passcode" and never shows a false balance. The owner decided otherwise (D-PC1).
- **Trust and safety, first advice:** the withdrawal passcode is only useful if the same passcode also guards changes to the bank account and the password. The owner decided otherwise (D-PC10).
- **UX, first advice:** if the clean profile is kept, a rehearsal at setup, a private mark that only the real profile shows, and a "log in again" control. The first three are withdrawn because of D-PC8; the clean profile never asks the player to sign in again (D-PC5).
- **First critique table**, as written then:

| # | Problem | Who it hurts | Severity |
|---|---|---|---|
| 1 | A real player who mistypes the passcode sees a 0 đ balance and an empty account. They will read this as "bị bùng". The product cannot say "wrong passcode" without revealing the private profile. The 30-minute removal of transactions has already taken away the history they would check. | Every player with a passcode; worst for a high-balance nightly player | Critical |
| 2 | The clean profile tells a guesser whether a guess was right: empty means wrong, full means right. A visible lockout would reveal that a private profile exists. Guess protection and deniability pull against each other. | Every player with a passcode | Critical |
| 3 | The idea mixes two jobs. Privacy is hiding activity from someone close who can open the phone or knows the password. Security is stopping a stranger from taking the money. The clean profile serves only privacy. The withdrawal confirmation serves only security. | — | High |
| 4 | A clean profile that can deposit, bet or withdraw needs a second wallet, which hides money and lets new-player offers be claimed again. A clean profile that cannot do those things looks unusual to anyone who tries. | Players; the business through repeated offers | High |
| 5 | The clean profile is believable at a glance only. Things outside it give it away: bank and deposit SMS on the same phone, the username, a linked bank account, invited friends, past support chats, and a passcode step that only some accounts show. | A player hiding activity from someone close | High |
| 6 | A forgotten passcode has no good answer. Any recovery path also works for whoever holds the player's phone. No recovery path locks the player away from real money. | Lapsed and occasional players | High |
| 7 | It does not protect a player whose phone is already unlocked and logged in, or a player who is forced to log in while someone watches. | A player hiding activity from someone close | Medium |
| 8 | Xiaomi Second Space is not this pattern. Each space has its own valid passcode; no source says a wrong passcode opens a decoy (S6, third-party source). A shipped pattern with the same effect is the passphrase wallet of the Trezor hardware wallet, where a typo opens a different, empty wallet (S4). | — | Medium |
| 9 | A second secret at every login adds time to the daily loop for mobile players. The cost is not measured. | Weekly and returning players | Medium |
| 10 | Support agents cannot tell which profile a caller should see, so "my account is empty" contacts are hard to resolve, and a caller can pretend to be the player. | Players; support cost | Medium |
| 11 | A brand that is seen as "the betting app that helps you hide it from your family" carries a dignity and trust cost. | The brand | Medium |

## Sources

Shared with the PRD; see `PRD-PASSCODE.md`, Appendix — Sources.
