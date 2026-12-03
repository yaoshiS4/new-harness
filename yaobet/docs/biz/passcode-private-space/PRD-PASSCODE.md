# PRD — Account passcode with a clean profile

**Version 0.8 · 23 November 2026 · Author: @pm**

## How to read this document

- Sections 1 to 5 explain the feature in plain words. Read them first.
- Section 6 holds the diagrams.
- Sections 7 to 12 each describe one flow. Each flow section has the same parts: purpose, who and when, the steps, the rules, the edge cases, and the acceptance criteria.
- Section 13 holds the rules that apply to every flow.
- Section 14 is the risk register. Every risk has a solution.
- Every rule, edge case and risk has a **Source** column with one of two values:
  - **Owner**: the product owner stated it. It is fixed.
  - **Default**: the product team chose it so the feature can be built. The owner can change it.
  - A row that mixes both says which part is which.
- Every Owner row is must-have. These Default rows are also must-have, because without them the clean profile or the money is not protected: LOG-8, LOG-11, LOG-15, CLN-2, CLN-12, CLN-14, CLN-16, CLN-17, WDR-11, WDR-16, WDR-17, GEN-5, GEN-6, GEN-7, GEN-10, RST-12, SET-15, CHG-11. Every other Default row is expected at release; the owner can move it to a later release.

## 1. Business context

| # | Fact | Source |
|---|---|---|
| 1 | Today the app deletes a player's deposit, withdrawal and betting records automatically every 30 minutes, unless the player chose to keep their data. | Owner |
| 2 | Today other information stays visible to anyone who logs in to the account: VIP progress, promotions, rewards, gifts received and other history. | Owner |
| 3 | The owner wants each player to be able to protect this information with a passcode. | Owner |
| 4 | The passcode protects the player from two people: someone close who can open the account, and someone who wants to take the money. | Owner |
| 5 | The owner named two situations: the player is in a public place, or a partner checks the player's phone. | Owner |
| 6 | The app never says that the clean profile exists. In a sensitive situation the player enters a wrong passcode on purpose. The other person then sees an account that looks just created. | Owner |

## 2. Purpose and scope

**Purpose.** This document tells the design, front-end, back-end, test and support teams what to build and how it must behave. It is written from the player's side. A reader needs no other document to build sections 7 to 11. Section 12 waits for the owner's reset design.

**In scope**

1. Inviting a player to set a passcode.
2. Setting a passcode.
3. Asking for the passcode at login.
4. The clean profile that opens after a wrong passcode at login.
5. Asking for the passcode to confirm a withdrawal by crypto or card, and the ban after 3 wrong passcodes in a row.
6. Changing the passcode.
7. Resetting a forgotten passcode: only the facts the owner has confirmed (section 12).

**Out of scope**

- The automatic 30-minute deletion of records. It exists today and this feature does not change it.
- Bank withdrawals. They never ask for the passcode.
- Turning the passcode off. The app does not offer it.
- The final wording of on-screen texts. That is the designer's work. This document says what each text must tell the player.
- The support team's internal process.
- Technical design.

### 2.1 Release conditions

Sections 7 to 11 can be built and tested now. The feature is not released to any player until the owner's reset design exists and a working reset route exists (RST-12). This is the only part that waits for the parked reset design. (Default)

Before release, all of these are true (Default):

1. The list in RSK-5 is complete and each item is matched to a rule.
2. Every acceptance criterion in sections 7 to 11 and 13, and RST-A5, passes on the real system, not on the mock.
3. CLN-A11 passes on every screen in the RSK-5 list.
4. The support team has read sections 4, 9.3 and 10.
5. A reset route works (RST-12).
6. The automatic test in RSK-18 runs in the build.

One switch can hide the invitation and the **Set passcode** button. While the switch hides them, the clean profile hides the **Set passcode** button too, as an account with no passcode does (section 9.3). It does not remove any passcode: an account that has one keeps the login passcode step and the withdrawal passcode step. (Default)

### 2.2 How we know it works

The server counts, per day: accounts that set a passcode; invitations answered with "set up later"; accounts banned after 3 wrong passcodes at a withdrawal; reset requests. Each target is set by the owner. These counts never say which profile a session opened (GEN-7). (Default)

## 3. Glossary

Use these words, and only these words, in designs, tickets and test cases.

| Term | Meaning |
|---|---|
| **Passcode** | A 6-digit number the player chooses. Draft on-screen name: **Mã PIN** (the designer decides). It is a different secret from the login password, the withdrawal password and any OTP. |
| **Login password** | The password the player types on the login form today. |
| **Withdrawal password** | The existing secret called **Mật khẩu rút tiền**. This feature does not change it. |
| **OTP** | A one-time code the app sends to the player by SMS or Telegram. |
| **Real profile** | The player's account as it is today, with its true balance and history. |
| **Clean profile** | A view of the same account that looks like an account created just now: 0 đ, no history, no data. The owner's specification calls it "decoy mode". Neither name ever appears on screen. |
| **Login passcode step** | The screen that asks for the passcode right after a correct login password. |
| **Withdrawal passcode step** | The screen that asks for the passcode to confirm a withdrawal by crypto or card. |
| **Maintenance message** | The popup "the system is under maintenance". The clean profile shows it when the player taps a blocked action (section 9.3). |
| **Ban** | The account ban the platform already has (Default: this document takes it that one exists). This feature adds one new reason for it: 3 wrong passcodes in a row at the withdrawal passcode step. Never write "suspend" or "lock" for it in a ticket. |
| **Wrong-passcode count** | The number of wrong passcodes in a row at the withdrawal passcode step. There is one count per account. |
| **Tier** | A VIP level. There are 5 tiers. Tier 1 is the lowest. A player who has not yet reached Tier 1 has no tier. |
| **Session** | From a confirmed login (after the login passcode step, when the account has one) until logout, time-out or a login on another device. |
| **Player** | The account holder. |
| **Person** | Whoever holds the device. It may not be the player. |
| **Support screen** | The back-office screen where a support agent looks at one player's account. |

## 4. The feature in eight points

| # | Point | Source |
|---|---|---|
| 1 | Setting a passcode is optional. A player without a passcode is invited once to set one. | Owner |
| 2 | An account with a passcode asks for it at every login, right after the correct login password. An account without a passcode logs in exactly as today. | Owner |
| 3 | The right passcode opens the real profile. | Owner |
| 4 | A wrong passcode opens the clean profile. The app shows no error. There is no limit on wrong passcodes at login. | Owner |
| 5 | The clean profile looks like an account created just now. The person can look around. Every tap that starts play, moves money, grants value or changes the account shows the maintenance message. No blocked action is saved. | Owner |
| 6 | To return to the real profile, the player logs out and logs in again with the right passcode. Nothing in the app explains this. The support team explains it case by case. | Owner |
| 7 | In the real profile, the player confirms every withdrawal by crypto or card with the passcode. After 3 wrong passcodes in a row there, the account is banned. The support team lifts the ban. | Owner |
| 8 | The player changes the passcode by entering the current one. A player who forgot the passcode resets it by OTP on a verified phone number, or through the support team. The owner has parked the reset design. | Owner |

### 4.1 Facts this document relies on

| # | Fact | Source |
|---|---|---|
| 1 | An account is logged in on one device at a time. A new login ends the session on the other device. | Owner |
| 2 | Every account has a phone number. The player enters it at sign-up and cannot change it. An account must verify this number before it can use any service. | Owner |
| 3 | A bank withdrawal goes only to a bank account in the account holder's name. That name cannot change after the first deposit or withdrawal. | Owner |
| 4 | The platform has an account ban that the support team can lift (WDR-9). | Default: this document takes it that it exists |
| 5 | The platform has live chat that works in a logged-in session. | Default: this document takes it that it exists |
| 6 | A player who is not logged in can reach the support team, as today. A banned player uses this route. | Default: this document takes it that it exists |
| 7 | The platform has a session time-out (value set by the owner). | Default: this document takes it that it exists |

### 4.2 Account and session states

| From | What happens | To | Rule |
|---|---|---|---|
| No passcode, invitation not answered | The player taps either button | No passcode, invitation answered | INV-6 |
| No passcode, invitation not answered | The player leaves without tapping | No change | INV-E1 |
| No passcode | Two matching entries that pass SET-11 | Passcode set, count 0. The session stays in the real profile | SET-4, SET-10, SET-11 |
| Passcode set, count 0 or 1 | The server checks a wrong passcode at a withdrawal by crypto or card | Count goes up by 1 | WDR-17 |
| Passcode set, count 1 or 2 | Right passcode at a withdrawal by crypto or card | Count 0 | Section 10.2, count table |
| Passcode set, count 2 | Third wrong passcode in a row | Banned | WDR-7 |
| Banned | The support team lifts the ban | Passcode set, count 0 | WDR-8; section 10.2, count table |
| Passcode set | Change of passcode, login, cancel, bank withdrawal | Same count | Section 10.2, count table |
| No session | Right passcode, or the account has no passcode | Session in the real profile | LOG-2, LOG-4 |
| No session | Any other entry, also one with fewer than 6 digits or none | Session in the clean profile | LOG-5, LOG-6 |
| Session in either profile | Logout, time-out, or login on another device | No session. A clean-profile session never turns into a real-profile session | CLN-10, CLN-15, LOG-13 |

## 5. Who it is for

| Player situation | What the feature gives them |
|---|---|
| Someone close knows the player's phone or login password, or the player is in a public place. | That person sees an account with no balance and no history. |
| A stranger has taken the player's login password. | The stranger cannot withdraw by crypto or card without the passcode. |
| The player has a passcode and mistypes it at login. | A way back: log out, log in again with the right passcode. |
| The player forgot the passcode. | A way to reset it (section 12). |
| The player never sets a passcode. | Nothing changes. No extra step anywhere. |

## 6. Diagrams

The diagrams below are drawn from the written rules of the owner's specification "Account Passcode", version 1.2. The diagrams inside that PDF are pictures, and the team's tools could not open them. If a diagram here differs from the owner's picture, the owner's picture is right and this section must be corrected.

### Diagram 1 — Use cases

```mermaid
flowchart LR
  P1["Player without a passcode"]
  P2["Player with a passcode"]
  X["Anyone who knows the login password"]
  CS["Support team"]
  subgraph APP["Yaobet player app"]
    U1(["Set a passcode"])
    U2(["Change the passcode"])
    U3(["Reset a forgotten passcode"])
    U4(["Log in with the passcode: real profile"])
    U5(["Log in with a wrong passcode: clean profile"])
    U6(["Confirm a crypto or card withdrawal with the passcode"])
  end
  U7(["Lift the ban after 3 wrong passcodes at a withdrawal"])
  P1 --> U1
  P2 --> U2
  P2 --> U3
  P2 --> U4
  P2 --> U6
  P2 --> U5
  X --> U5
  CS --> U3
  CS --> U7
```

### Diagram 2 — Invitation and setup

```mermaid
flowchart TD
  A(["Player without a passcode logs in"]) --> B{"Invitation already answered?"}
  B -- "No" --> C["App shows the invitation modal"]
  B -- "Yes" --> Z1(["No modal. Player uses the app"])
  C --> D{"Player chooses"}
  C -- "Closes the app or reloads without tapping" --> N1(["Invitation not answered. The modal shows again"])
  D -- "Set up later" --> Z1
  D -- "Set up now" --> E["App opens the profile page and shows the setup modal"]
  F(["Player taps Set passcode on the profile page"]) --> E
  E --> G["Player enters 6 digits"]
  G --> S{"Six equal digits, 123456 or 654321?"}
  S -- "Yes" --> R["App asks for a passcode that is harder to guess. Nothing is saved"]
  R --> G
  S -- "No" --> H["Player enters the 6 digits again and taps Confirm"]
  H --> I{"Do the two entries match?"}
  I -- "No" --> J["App says the two codes do not match. Nothing is saved"]
  J --> G
  I -- "Yes" --> K["App saves the passcode and shows the success message"]
  K --> Z2(["Passcode is set. Player stays in the real profile"])
```

### Diagram 3 — Login

```mermaid
flowchart TD
  A(["Player submits the login form"]) --> B{"Login password correct?"}
  B -- "No" --> C(["Normal login error. Not logged in"])
  B -- "Yes" --> BAN{"Is the account banned?"}
  BAN -- "Yes" --> BM(["Normal banned-account message. Not logged in"])
  BAN -- "No" --> D{"Does the account have a passcode?"}
  D -- "No" --> E(["Account opens as today"])
  D -- "Yes" --> F["App shows the login passcode step"]
  F -- "Confirms an entry" --> G{"Is the entry the right passcode?"}
  F -- "Closes the app" --> X1(["No session. The next visit shows the login form"])
  G -- "Yes" --> H(["Real profile opens"])
  G -- "No: wrong, incomplete or empty" --> I(["Clean profile opens. No error is shown"])
  G -- "Network or server error" --> ER["Normal error message. No profile opens"]
  ER --> F
```

### Diagram 4 — A tap in the clean profile

```mermaid
flowchart TD
  A(["Person in the clean profile taps something"]) --> B{"What kind of tap?"}
  B -- "Opens a page to read" --> C(["Page opens. It looks like a new account"])
  B -- "Starts play, moves money, grants value or changes the account" --> D["App shows the maintenance message"]
  D --> E(["Person closes the popup and stays on the same page. Nothing is saved"])
  B -- "Log out" --> F(["Session ends. Login page shows"])
  B -- "Live chat" --> G(["Chat opens as on a new account"])
  B -- "Opens a blocked page by its address" --> D
  B -- "Copies the referral link" --> H(["Works as on a new account"])
```

### Diagram 5 — Confirming a withdrawal by crypto or card

```mermaid
flowchart TD
  A(["Player in the real profile submits a withdrawal that passes today's checks"]) --> B{"Method is crypto or card, and the account has a passcode?"}
  B -- "No" --> C(["Withdrawal continues as today. No passcode is asked"])
  B -- "Yes" --> D["App shows the withdrawal passcode step. If the count is 1 or 2, it shows the tries left"]
  D -- "Player confirms 6 digits" --> E{"Passcode right?"}
  D -- "Player cancels" --> L(["No request is made. The count does not change"])
  E -- "Yes" --> F["Count returns to 0"]
  F --> G(["Withdrawal request is made"])
  E -- "No" --> H["Count goes up by 1. No request is made. Money stays in the wallet"]
  H --> I{"Count is 3?"}
  I -- "No" --> J["App says the passcode is wrong and how many tries are left"]
  J --> D
  I -- "Yes" --> K(["Account is banned. App tells the player to contact support"])
```

### Diagram 6 — Changing the passcode

```mermaid
flowchart TD
  A(["Player in the real profile taps Change passcode"]) --> B["Player enters the current passcode, then a new 6-digit passcode twice, and taps Update"]
  B --> C{"Do the two new entries match?"}
  C -- "No" --> D["App says the two codes do not match. Nothing changes"]
  D --> B
  C -- "Yes" --> S{"New passcode is six equal digits, 123456 or 654321?"}
  S -- "Yes" --> R["App asks for a passcode that is harder to guess. Nothing changes"]
  R --> B
  S -- "No" --> E{"Current passcode right?"}
  E -- "No" --> F["App says the current passcode is wrong. Nothing changes"]
  F --> B
  E -- "Yes" --> G(["New passcode is saved. App shows the success message"])
```

There is no diagram for the reset of a forgotten passcode, because the owner has parked that design (section 12).

## 7. Flow 1 — Invitation

**Purpose.** Tell a player who has no passcode that the feature exists, once.

**Who and when.** A player without a passcode, at login. Diagram 2.

### 7.1 Steps

| # | The player does | The app does | The player sees |
|---|---|---|---|
| 1 | Logs in with the correct login password. | Checks that the account has no passcode and has not answered the invitation. | The invitation modal, on top of the home page. |
| 2a | Taps "set up later". | Closes the modal. Records that the invitation was answered. | The home page. |
| 2b | Taps "set up now". | Records that the invitation was answered. Opens the profile page and shows the setup modal. | The first setup screen (section 8). |

### 7.2 Rules

| ID | Rule | Source |
|---|---|---|
| INV-1 | Setting a passcode is optional. A player who never sets one uses every part of the app exactly as today. | Owner |
| INV-2 | A player without a passcode sees the invitation modal after login, until the invitation is answered. | Owner for the first login; Default for the repeats |
| INV-3 | An account created after release sees the invitation modal at its first login. | Default |
| INV-4 | The modal has two buttons. The owner's specification names them “Setup later” and “Setup Now”. This document writes them as "set up later" and "set up now". | Owner |
| INV-5 | "Set up later" closes the modal. "Set up now" opens the profile page and shows the setup modal. | Owner |
| INV-6 | The invitation is answered only when the player taps one of the two buttons. The modal has no other way to close. An answered invitation never shows again. The server records the answer per account. It is not kept on the device. | Default |
| INV-7 | The modal tells the player that a passcode protects the account. It does not say what a wrong passcode does. | Owner |
| INV-8 | A player who already has a passcode never sees the modal. | Owner |
| INV-9 | The modal never shows in the clean profile. | Default |

### 7.3 Edge cases

| ID | Case | What the app does | Source |
|---|---|---|---|
| INV-E1 | The player closes the app or reloads the page while the modal is open, without tapping a button. | The invitation is not answered. The modal shows again the next time the app opens the home page, with or without a new login. | Default |
| INV-E2 | The player tapped "set up later" and wants a passcode a week later. | The player taps **Set passcode** on the profile page (rule SET-1). | Owner |

### 7.4 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| INV-A1 | A player without a passcode who has never answered the invitation | They log in | The invitation modal shows with two buttons: "set up later" and "set up now". |
| INV-A2 | The invitation modal is open | The player taps "set up later" | The modal closes. The modal does not show at any later login. |
| INV-A3 | The invitation modal is open | The player taps "set up now" | The profile page opens and the setup modal shows. |
| INV-A4 | The invitation modal is open | The player reloads the page | The modal shows again. |
| INV-A5 | A player who has a passcode | They log in | No invitation modal shows. |
| INV-A6 | A player without a passcode | They deposit, play and withdraw | Each works as today. No passcode is asked anywhere. |

## 8. Flow 2 — Setting a passcode

**Purpose.** Let the player choose a passcode.

**Who and when.** A logged-in player without a passcode, in the real profile. They arrive from "set up now" in the invitation, or from the **Set passcode** button on the profile page. Diagram 2.

### 8.1 Steps

| # | The player does | The app does | The player sees |
|---|---|---|---|
| 1 | Taps "set up now", or taps **Set passcode** in the Bảo mật section of the profile page. | Shows the setup modal. Asks for no login password and no OTP. | The first setup screen. It tells the player four things: (1) the passcode protects the account; (2) the app asks for it at every login and at every withdrawal by crypto or card; (3) the player must remember it; (4) the player should log out after each use. |
| 2 | Enters 6 digits. | Accepts digits only. When there are exactly 6, checks SET-11. If the passcode is refused: shows the message to choose a passcode that is harder to guess, and empties the field. If not: moves on. | The confirm screen. |
| 3 | Enters the same 6 digits again and taps **Confirm**. | Compares the two entries. | If they match: step 4. If they differ: a message that the two codes do not match, and an empty entry screen (step 2). |
| 4 | — | Saves the passcode. | A message that the passcode is set. The player is still in the real profile. |

### 8.2 Rules

| ID | Rule | Source |
|---|---|---|
| SET-1 | The profile page always offers a way to set a passcode to a player who has none. | Owner |
| SET-2 | That way is a **Set passcode** button in the existing Bảo mật section of the profile page. | Default |
| SET-3 | The passcode is exactly 6 digits. Letters and symbols cannot be typed. | Owner |
| SET-4 | The player enters the passcode twice and taps **Confirm**. The passcode is saved only when both entries are the same. The app then shows a message that the passcode is set. | Owner |
| SET-5 | Setup asks for no login password and no OTP. Whoever sets a passcode from a logged-in session is treated as the real player. | Owner |
| SET-6 | The first setup screen tells the player that the passcode protects the account. | Default |
| SET-7 | The first setup screen also tells the player when the app asks for the passcode (at every login, and at every withdrawal by crypto or card) and to remember it. | Default |
| SET-8 | No screen, help text, invitation or message says what a wrong passcode does at login, or that the clean profile exists. | Owner |
| SET-9 | A player who leaves setup before step 4 has no passcode. | Default |
| SET-10 | After setup the player stays in the real profile. The app asks for the passcode from the next login, and from the next withdrawal by crypto or card. | Default |
| SET-11 | Setup refuses a passcode made of six equal digits (for example 111111) and the straight runs 123456 and 654321. The screen says to choose a passcode that is harder to guess. | Default |
| SET-12 | Setting a passcode sends no SMS, no email, no Telegram message and no in-app notification. | Owner |
| SET-13 | After the passcode is set, the Bảo mật section shows **Change passcode** in place of **Set passcode**. | Owner for the Change passcode button on the profile page; Default for the Bảo mật section and for hiding Set passcode |
| SET-14 | The first setup screen also tells the player to log out after each use. An open session is not asked for the passcode again until the next login (LOG-12). | Default |
| SET-15 | The server checks every set-passcode request. It refuses the request when the account already has a passcode, when the entry is not exactly 6 digits, or when the entry breaks SET-11. The check is never done only on the screen. | Default |

### 8.3 Edge cases

| ID | Case | What the app does | Source |
|---|---|---|---|
| SET-E1 | The two entries differ. | Shows the message that the two codes do not match. Saves nothing. Returns to an empty entry screen. | Owner |
| SET-E2 | The player closes the app, goes back or loses the session before the success message. | No passcode is saved. | Default |
| SET-E3 | The connection drops after the player taps **Confirm**, and the player cannot tell whether the passcode was saved. | The app shows its normal error message. When the player opens the profile page again, the Bảo mật section shows the true state: **Change passcode** if the passcode was saved, **Set passcode** if it was not. | Default |
| SET-E4 | Someone else, using a session the player left open, sets the first passcode. | Nothing special. The owner accepted this: rule SET-5. The player recovers through the reset (section 12). | Owner for accepting it; Default for the recovery |
| SET-E5 | The player tries to set a passcode from the clean profile. | The maintenance message shows (rule CLN-9). The account's real passcode does not change. | Owner |

### 8.4 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| SET-A1 | A logged-in player without a passcode | They tap **Set passcode** on the profile page | The setup modal shows. No login password and no OTP is asked. |
| SET-A2 | The first setup screen is open | The player reads it | It says the passcode protects the account, that it is asked at every login and at every withdrawal by crypto or card, to remember it, and to log out after each use. It says nothing about what a wrong passcode does. |
| SET-A3 | The player entered 6 digits | They enter the same 6 digits again and tap **Confirm** | The passcode is saved. A message says the passcode is set. The player is still in the real profile. |
| SET-A4 | The player entered 6 digits | They enter 6 different digits and tap **Confirm** | A message says the two codes do not match. No passcode is saved. |
| SET-A5 | The player is on the entry screen | They enter 5 digits | The screen does not move on. |
| SET-A6 | The player is on the entry screen | They enter 111111, 123456 or 654321 | The screen asks for a passcode that is harder to guess. No passcode is saved. |
| SET-A7 | The player is part-way through setup | They close the app and log in again | The account has no passcode. Login asks for no passcode. |
| SET-A8 | The player has just set a passcode | They log out and log in with the correct login password | The login passcode step shows. |
| SET-A9 | The player has just set a passcode | They check SMS, email, Telegram and in-app notifications | No message about the passcode was sent. |
| SET-A10 | The player has just set a passcode and has not logged out | They submit a withdrawal by crypto or card | The withdrawal passcode step shows. |

## 9. Flow 3 — Login, the real profile and the clean profile

**Purpose.** Open the real profile for the player who knows the passcode. Show a clean profile to anyone who does not.

**Who and when.** Anyone who logs in to an account that has a passcode. Diagrams 3 and 4.

### 9.1 Steps

| # | The person does | The app does | The person sees |
|---|---|---|---|
| 1 | Types the login details and submits the login form. | Checks the login password. | If the password is wrong: the app's normal login error. Stop. |
| 2 | — | If the account is banned: shows the platform's normal banned-account message. Stop (LOG-16). If the account has no passcode: opens the account as today. Stop. If the account has a passcode: shows the login passcode step. | A screen with one field, labelled **Mã PIN**. The field is empty. On a phone, the number keypad is open. |
| 3 | Enters a passcode and confirms. | Checks the passcode on the server. Starts a session. | If the passcode is right: the real profile. If it is anything else: the clean profile. Both open in the same way: same loading indicator, same home page, same page address, no message. |

### 9.2 Rules — login

| ID | Rule | Source |
|---|---|---|
| LOG-1 | After a correct login password, an account that has a passcode shows the login passcode step. | Owner |
| LOG-2 | An account without a passcode shows no login passcode step. Its login has the same screens and taps as today, apart from the invitation modal until it is answered (INV-2, INV-6). | Owner; Default for the repeats of the invitation (INV-2) |
| LOG-3 | A wrong login password shows the app's normal login error. The login passcode step does not show. | Default |
| LOG-4 | The right passcode opens the real profile. | Owner |
| LOG-5 | A wrong passcode opens the clean profile. The app shows no error and no hint. | Owner |
| LOG-6 | An entry with fewer than 6 digits, or no digits, is treated as a wrong passcode: the clean profile opens. | Default |
| LOG-7 | There is no limit on wrong passcodes at login. | Owner |
| LOG-8 | The login behaves the same for a right and a wrong passcode. These must be identical: the screens and their order, the loading indicator, the page that opens, and the page address. The server does the same work for a right and a wrong passcode. There is no message, no counter, no animation and no delay that depends on the passcode. | Default |
| LOG-9 | The passcode field is always empty when it opens. The app does not keep the passcode on the device. | Default |
| LOG-10 | Every way of starting a new session on an account with a passcode goes through the login passcode step. No login route skips it. | Owner |
| LOG-11 | No session exists until the person confirms the login passcode step. If they close the app at that step, they are not logged in. The server accepts a passcode at the login passcode step only for a login whose password it has just checked. It refuses a passcode sent without one. | Default |
| LOG-12 | When the player reopens the app and the session is still valid, the same profile opens. The app does not ask for the passcode again. | Default |
| LOG-13 | An account is logged in on one device at a time. A new login on a second device ends the session on the first device. The first device shows the app's normal session-ended behaviour. On an account with a passcode, the session on the first device ends when the second device confirms the login passcode step. There, a correct login password alone ends nothing. On an account without a passcode, the session on the first device ends at the login, as today. | Owner for the first two sentences; Default for the rest |
| LOG-14 | On the second device, the right passcode opens the real profile and a wrong passcode opens the clean profile, as in LOG-4 and LOG-5. | Default |
| LOG-15 | The server decides which profile a session shows. Nothing stored in the browser names the profile. | Default |
| LOG-16 | If the account is banned, the app shows the platform's normal message for a banned account after the login password. The login passcode step does not show. The message says nothing about a passcode. | Default |
| LOG-17 | Only one profile is open on an account at any time: the real profile or the clean profile. Never both. | Owner |

### 9.3 Rules — the clean profile

**What the clean profile shows**

| Area | What the clean profile shows | Source |
|---|---|---|
| Balance | 0 đ | Owner |
| Payment history and betting history | Empty, as on a new account | Owner |
| Rebate history (lịch sử hoàn trả) | Empty, as on a new account | Owner |
| Khuyến mãi của tôi / Thưởng của tôi | Empty, as on a new account | Owner |
| Notifications | Empty, as on a new account | Owner |
| VIP: current level, progress, level-up history | As on a new account: the starting state, no progress, no history | Owner |
| Referral commission (the Giới thiệu bạn bè page) | No commission, no referred friends | Owner |
| Complaint tickets (Khiếu nại) | No tickets | Owner |
| Gifts, points, store items | None | Default |
| Linked bank accounts and saved crypto wallets | None | Default |
| Past conversations with support | None | Default |
| Avatar, real name, email | Not filled in | Default |
| Username and phone number | The real username and the real phone number, shown in the same format as in the real profile | Default |
| Bảo mật section | As on an account with no passcode: the **Set passcode** button shows; the withdrawal password and two-step verification show as not set | Default |
| Promotions for new players | Shown as on a new account | Default |
| Any screen or data not listed above | What an account created today shows | Owner |

**What a tap does in the clean profile**

| Tap | Result | Source |
|---|---|---|
| Opening and reading a page: the lobby, game lists, promotion pages, the VIP page, the profile page, history pages | The page opens. It shows what a new account shows. | Owner |
| Playing any game, including free or trial play | Maintenance message | Owner; Default for free or trial play |
| Deposit | Maintenance message | Owner |
| Withdraw | Maintenance message | Owner |
| Changing the login password | Maintenance message | Owner |
| Adding or changing a bank account or a crypto wallet | Maintenance message | Owner |
| Setting a passcode | Maintenance message | Owner |
| Claiming or joining a promotion, a reward, a gift or a store item | Maintenance message | Owner |
| Setting or changing the withdrawal password or two-step verification | Maintenance message | Default |
| Editing the avatar, the real name or the email | Maintenance message | Default |
| Sending a complaint ticket | Maintenance message | Default |
| Copying the referral link | Works as on a new account | Default |
| Opening live chat with support | Chat opens as on a new account | Default |
| Log out (Đăng xuất) | Logs out, as in the real profile | Owner |
| Any button not listed that would start play, move money, grant value or change the account | Maintenance message | Owner |

| ID | Rule | Source |
|---|---|---|
| CLN-1 | The clean profile looks like an account created just now. Everything is clean: no balance, no history, no data. | Owner |
| CLN-2 | The server sends the clean profile only new-account data. The player's real data is never sent to the device during a clean-profile session, not even hidden. | Default |
| CLN-3 | The maintenance message is a popup. It shows at the first tap on a blocked action, before any form or game opens. | Owner for the popup; Default for the timing |
| CLN-4 | The person closes the popup and stays on the same page. No OTP is sent after a blocked tap. | Default |
| CLN-5 | The popup gives no end time, no reason and no countdown. No maintenance notice shows anywhere before a tap or a direct visit to a blocked page. | Default |
| CLN-6 | After a blocked tap, nothing is saved to the account and nothing is granted. | Owner |
| CLN-7 | The person in the clean profile cannot start a deposit or a game. | Owner |
| CLN-8 | No blocked tap asks the person to sign in again or to prove who they are. | Default |
| CLN-9 | Nothing in the clean profile confirms that the account has a passcode. Tapping **Set passcode** there shows the maintenance message and does not change the real passcode. | Owner for the maintenance result; Default for the button |
| CLN-10 | The way back to the real profile is to log out and log in again with the right passcode. The account menu is the same in both profiles and holds the normal Đăng xuất. | Owner for the first sentence; Default for the second |
| CLN-11 | Nothing in the app explains the way back. The support team explains it case by case. | Owner |
| CLN-12 | While the clean profile is open, the account still receives deposits, bet results, gifts and tier changes. The clean profile shows none of them: no balance change, no badge, no pop-up, no counter. They are all there at the next login to the real profile. | Default |
| CLN-13 | A promotion the player already used in the real profile stays used. The clean profile cannot be used to claim it a second time, because every claim there shows the maintenance message. | Default |
| CLN-14 | At every logout and every login, the app clears the account data it kept on the device (for example recently played games, a cached balance, saved pages). The clean profile shows nothing left over from a real-profile session. | Default |
| CLN-15 | A session in the clean profile ends the same way as a session in the real profile: by log out, by session time-out, or by a login on another device. | Default |
| CLN-16 | The support screen shows the agent a mark that says the chat comes from a clean-profile session. The mark shows above the account data. The person in the chat never sees the mark. | Default |
| CLN-17 | The server refuses every blocked action that comes from a clean-profile session. The block is never done only on the screen. A blocked page opened by its address shows the maintenance message, not the form. | Default |
| CLN-18 | Each clean-profile session opens an empty chat. A chat held in an earlier session, real or clean, never shows in a clean-profile session. | Default |

### 9.4 Edge cases

| ID | Case | What the app does | Source |
|---|---|---|---|
| LOG-E1 | The player mistypes one digit at login. | Opens the clean profile with no cue. The player logs out and logs in with the right passcode. | Owner |
| LOG-E2 | The player logs out of the clean profile and mistypes again. | Opens the clean profile again, with no message. | Owner |
| LOG-E3 | Someone tries wrong passcodes again and again. | Each login opens the clean profile. No limit, no delay, no ban. | Owner for no limit and no ban; Default for no delay (LOG-8) |
| LOG-E4 | The person closes the app at the login passcode step. | No session starts. The next visit shows the login form. | Default |
| LOG-E5 | The network fails at the login passcode step. | Shows the app's normal error message. The message is the same whatever was typed. No profile opens. The step opens again with an empty field. | Default |
| LOG-E6 | The real profile is open on the player's phone, and another person logs in on a second device. | The player's session ends. The second device opens the real or the clean profile according to the passcode entered there. | Owner for the session end; Default for the rest |
| LOG-E8 | The person waits at the login passcode step longer than the platform allows. | The app returns to the login form with its normal message. The message is the same whatever was typed. No profile opens. | Default |
| CLN-E2 | The same phone was used in the real profile five minutes ago. | Rule CLN-14: nothing from that session shows, including with the browser's back button. | Default |
| CLN-E3 | The person opens live chat and asks why the account is empty. | The chat opens as on a new account. The agent sees the clean-profile mark (CLN-16). | Default |
| CLN-E4 | The session times out while the person is in the clean profile. | The app behaves as it does today when a session ends. | Default |
| CLN-E5 | A new screen or data source is added to the app later and nobody decided how the clean profile shows it. | It shows what a new account shows. Until that is built, the screen shows empty in the clean profile. | Default |

### 9.5 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| LOG-A1 | An account with a passcode, after the correct login password | The player enters the right passcode | The real profile opens with the true balance. |
| LOG-A2 | An account without a passcode whose invitation is already answered | The player enters the correct login password | The account opens. No passcode step shows. The screens and taps are the same as before this feature. |
| LOG-A3 | Any account | The player enters a wrong login password | The normal login error shows. No passcode step shows. |
| LOG-A4 | An account with a passcode, after the correct login password | The person enters a wrong 6-digit passcode | The clean profile opens. No error shows. |
| LOG-A5 | An account with a passcode, after the correct login password | The person confirms with 3 digits, or with an empty field | The clean profile opens. No error shows. |
| LOG-A6 | An account with a passcode | The person logs in with a wrong passcode 20 times | Each login opens the clean profile. No message, counter, delay or ban follows. |
| LOG-A7 | Two logins on the same account, one with the right passcode and one with a wrong passcode | A tester compares them | The screens, their order, the loading indicator, the opening page and the page address are the same. Over repeated logins, the average response time for a right and a wrong passcode differs by no more than two runs of the same case differ. |
| LOG-A8 | The player logged in before | The login passcode step opens | The field is empty. The browser does not offer to fill it in. |
| LOG-A9 | The real profile is open on device A, on an account with a passcode | The player enters the correct login password on device B, then confirms the login passcode step | After the login password alone, the session on device A still works. After the passcode step is confirmed, the session on device A ends. |
| LOG-A10 | A session is still valid | The player closes and reopens the app | The same profile opens. No passcode is asked. |
| LOG-A11 | The list of login routes from RSK-5 and an account with a passcode | A tester starts a session by each route | Each route shows the login passcode step. |
| LOG-A12 | A correct login password and no passcode entered yet | A tester asks the server for account data | The server refuses. After the app is closed and reopened, the login form shows. |
| LOG-A13 | A banned account that has a passcode | The person enters the correct login password | The banned-account message shows. No login passcode step shows. The message does not mention a passcode. |
| CLN-A1 | The clean profile is open | The person opens the wallet, each history page, Khuyến mãi của tôi, notifications, VIP, Giới thiệu bạn bè and Khiếu nại | Each shows what an account created the same day shows. The balance is 0 đ. |
| CLN-A2 | The clean profile is open | The person opens the lobby, a game list, a promotion page and the VIP page | Each opens and can be read. |
| CLN-A3 | The clean profile is open | The person taps a game, Deposit or Withdraw | The maintenance message shows. No game, deposit page or withdrawal form opens. |
| CLN-A4 | The clean profile is open | The person taps to change the login password, a bank account, a crypto wallet, the withdrawal password or two-step verification | The maintenance message shows. Nothing is saved. No OTP is sent. |
| CLN-A5 | The clean profile is open | The person opens the Bảo mật section and taps **Set passcode** | The section looks like that of an account with no passcode. The maintenance message shows. The real passcode still works at the next login. |
| CLN-A6 | The clean profile is open | The person taps to claim or join a promotion, a reward, a gift or a store item | The maintenance message shows. Nothing is granted. |
| CLN-A7 | The clean profile is open | The person closes the maintenance message | They are on the same page as before the tap. |
| CLN-A8 | The clean profile is open and a deposit is credited to the account | The person looks at the balance, history and notifications | Nothing changes: 0 đ, no record, no badge, no pop-up. |
| CLN-A9 | The deposit in CLN-A8 | The player logs out and logs in with the right passcode | The deposit is in the balance and in the history. |
| CLN-A10 | The player used the real profile, then logged out | Someone logs in on the same device with a wrong passcode | Nothing from the real session shows: no recently played games, no old balance, also not with the back button. |
| CLN-A11 | A tester has the clean profile and an account created the same day whose invitation is already answered, side by side. The screens are those in the list made for RSK-5. | They compare every screen | The only difference is the maintenance message on blocked taps. |
| CLN-A12 | The clean profile is open | The person taps Đăng xuất, then logs in with the right passcode | The real profile opens. |
| CLN-A13 | The clean profile is open | A deposit, withdrawal or account-change request is sent straight to the server | The server refuses it. Nothing is saved. |
| CLN-A14 | The clean profile is open | A tester reads every server answer, the browser storage and the analytics calls | No real balance, history, name, bank account or wallet appears, and nothing names the profile. |
| CLN-A15 | A chat opened from the clean profile | The agent opens it | The mark shows above the account data. The person's chat window shows no mark. |

## 10. Flow 4 — Confirming a withdrawal by crypto or card

**Purpose.** Stop anyone who does not know the passcode from taking money out by crypto or card.

**Who and when.** A player with a passcode, in the real profile, who submits a withdrawal by crypto or card. Diagram 5.

### 10.1 Steps

| # | The player does | The app does | The player sees |
|---|---|---|---|
| 1 | Fills in a withdrawal by crypto or card and submits it. | Runs today's checks first (WDR-19). Checks that the account has a passcode. Makes no request yet. | The withdrawal passcode step: one field labelled **Mã PIN**, number keypad on a phone. If the count is 1 or 2: the number of tries left before the account is banned. A way to cancel. |
| 2 | Enters the passcode and confirms. | Checks the passcode on the server. | If right: step 3. If wrong: step 4. |
| 3 | — | Makes the withdrawal request. Returns the wrong-passcode count to 0. | The normal screen after a withdrawal request. |
| 4 | — | Makes no request. Adds 1 to the wrong-passcode count. | If the count is 1 or 2: a message that the passcode is wrong, with the number of tries left before the account is banned. The field is empty again. If the count is 3: step 5. |
| 5 | — | Bans the account. | A message that the account is banned and that the player must contact support. |

### 10.2 Rules

| ID | Rule | Source |
|---|---|---|
| WDR-1 | A player with a passcode must enter it to confirm every withdrawal by crypto or card. | Owner |
| WDR-2 | No withdrawal request is made before the right passcode is entered. The money stays in the wallet. | Owner |
| WDR-3 | A bank withdrawal never asks for the passcode. | Owner |
| WDR-4 | A player without a passcode withdraws exactly as today, by any method. | Owner |
| WDR-5 | A wrong passcode at this step shows a message that the passcode is wrong. | Owner |
| WDR-6 | After the 1st and the 2nd wrong passcode in a row, the message also says how many tries are left before the account is banned. | Default |
| WDR-7 | After 3 wrong passcodes in a row at this step, the account is banned. | Owner |
| WDR-8 | The support team lifts the ban after its own check. | Owner |
| WDR-9 | The ban is the platform's existing account ban. This feature changes nothing about what a ban stops, shows or does to requests already made. | Default |
| WDR-10 | At the 3rd wrong passcode, the app shows a message that the account is banned and tells the player to contact support. | Default |
| WDR-11 | The server checks the passcode and refuses every crypto or card withdrawal request that does not come with the right passcode. The check is never done only on the screen. The server keeps the wrong-passcode count. The server checks one entry at a time for an account. Entries sent together never give more than 3 wrong tries. | Default |
| WDR-12 | The withdrawal password (Mật khẩu rút tiền) stays as it is today. The passcode does not replace it. | Default |
| WDR-13 | Where a withdrawal asks for both, the app asks for the withdrawal password first and the passcode second. | Default |
| WDR-14 | Each withdrawal method has one setting: "asks for the passcode", yes or no. Crypto and card are yes. Bank is no. A method added later cannot go live until the owner has set its value. | Default |
| WDR-15 | The player can cancel the withdrawal passcode step. Cancelling makes no request and does not change the count. | Default |
| WDR-16 | The withdrawal passcode step sends the entry only when it has exactly 6 digits. Fewer than 6 digits is not a try. The server refuses an entry that is not exactly 6 digits and does not count it. | Default |
| WDR-17 | The server counts a wrong passcode when it has received and checked it, also when the answer does not reach the phone. When the step opens with a count of 1 or 2, it shows how many tries are left. | Default |
| WDR-18 | When the account is banned under WDR-7, the server records the reason "3 wrong passcodes at a withdrawal" and the time. | Default |
| WDR-19 | The app runs every check it runs today (amount, balance, limits, withdrawal password) before it shows the withdrawal passcode step. A withdrawal that fails one of these checks shows today's message. It does not show the passcode step. It does not change the count. | Default |

**The wrong-passcode count.** There is one count per account. It never expires with time (Default).

| Event | Effect on the count | Source |
|---|---|---|
| A wrong passcode at the withdrawal passcode step | Goes up by 1 | Owner |
| The right passcode at the withdrawal passcode step | Returns to 0 | Default |
| The support team lifts the ban | Returns to 0 | Default |
| The player cancels the step, closes the app, logs out or logs in again | No change | Default |
| A wrong or a right passcode at login | No change | Owner |
| A wrong or a right passcode in the change modal | No change | Owner |
| A bank withdrawal | No change | Default |
| A wrong withdrawal password | No change | Default |
| A network or server error before the server has checked the entry, or an entry the server never received | No change | Default |
| The passcode is changed or reset | No change | Default |

### 10.3 Edge cases

| ID | Case | What the app does | Source |
|---|---|---|---|
| WDR-E1 | The player made 2 wrong tries last month and makes 1 wrong try today. | The count was kept. The account is banned. The message after tries 1 and 2 warned the player (WDR-6). | Default |
| WDR-E2 | The network fails while the passcode is being sent. | Shows the app's normal error message. No request is made. The try counts only if the server received the passcode and found it wrong (WDR-17). | Default |
| WDR-E3 | The player entered the right passcode, the request was made, but the answer never reached the phone. The player submits again. | After any error at this step, the app shows the true state of the withdrawal (made or not made) before the player can submit another one. One confirmation never creates two requests. | Default |
| WDR-E4 | Another device logs in to the account while the player is on the withdrawal passcode step. | The player's session ends (LOG-13). The unfinished try does not count. No request is made. | Default |
| WDR-E5 | A withdrawal request is waiting when the account is banned. | It is handled as the platform handles waiting requests of any banned account today. The balance is not changed by the ban. | Default |
| WDR-E6 | The player was banned because they really forgot the passcode. Support lifts the ban. | The passcode is still the same. The count is 0. The player resets the passcode (section 12) before trying again. | Default |
| WDR-E7 | Someone with an open session enters 3 wrong passcodes on purpose to get the player banned. | The account is banned. The owner accepted this. The player contacts support. | Owner |
| WDR-E8 | The player types the withdrawal password into the passcode field by mistake. | It counts as a wrong passcode. To prevent this, the step is labelled **Mã PIN**, accepts 6 digits only, and uses the number keypad. | Default |
| WDR-E9 | The player changes the passcode while an earlier withdrawal request is still waiting. | The earlier request continues unchanged. | Default |

### 10.4 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| WDR-A1 | A player with a passcode, in the real profile, at a withdrawal by crypto or card | They enter the right passcode | The withdrawal request is made. |
| WDR-A2 | A player with a passcode | They submit a bank withdrawal | No passcode is asked. The withdrawal works as today. |
| WDR-A3 | A player without a passcode | They submit a withdrawal by any method | No passcode is asked. The withdrawal works as today. |
| WDR-A4 | A player on the withdrawal passcode step with a count of 0 | They enter a wrong passcode | A message says the passcode is wrong and that 2 tries are left. No request is made. The balance is unchanged. |
| WDR-A5 | A player with a count of 2 | They enter a third wrong passcode | The account is banned. A message tells the player to contact support. No request is made. |
| WDR-A6 | A player with a count of 2 | They cancel, log out, log in with the right passcode, start a new withdrawal by crypto or card and enter a wrong passcode | The account is banned: the count was kept. |
| WDR-A7 | A player with a count of 2 | They enter the right passcode at a withdrawal, then a wrong passcode at the next withdrawal | The account is not banned. The message says 2 tries are left. |
| WDR-A8 | A player with a count of 2 | They enter a wrong current passcode in the change modal, log out, log in with a wrong passcode, log out, log in with the right passcode, and submit a withdrawal by crypto or card | The account is not banned. The withdrawal passcode step shows that 1 try is left (WDR-17). |
| WDR-A9 | A player with a count of 2 | The network fails before the passcode reaches the server | The normal error message shows. The account is not banned. The next time the withdrawal passcode step opens, it shows that 1 try is left (WDR-17). |
| WDR-A10 | A player whose ban the support team lifted | They enter the right passcode at a withdrawal by crypto or card | The request is made. At the next withdrawal by crypto or card, one wrong passcode shows the message with 2 tries left. |
| WDR-A11 | A player with a passcode, in the real profile | A call to make a crypto or card withdrawal reaches the server without a passcode | The server refuses the call. No withdrawal request is made. |
| WDR-A12 | The request was made but the answer was lost | The player returns to the withdrawal page | The page shows the request as made. A second request is not created by the same confirmation. |
| WDR-A13 | A player with a count of 2 | The server receives a wrong passcode and the answer is lost | The account is banned. At the next login the platform's normal banned-account message shows (LOG-16). |
| WDR-A14 | A player with a count of 2 | They enter 5 digits and try to confirm | Nothing is sent. The account is not banned. The step still shows 1 try left. |
| WDR-A15 | A withdrawal that asks for the withdrawal password and the passcode | The player submits it | The withdrawal password is asked first and the passcode second. A wrong withdrawal password does not open the passcode step. |
| WDR-A16 | A count of 2 and a balance lower than the amount | The player submits a crypto withdrawal | Today's message shows. No passcode step shows. The account is not banned. |
| WDR-A17 | A count of 1 | A 4-digit entry is sent straight to the server | The server refuses it. The next time the step opens, it shows 2 tries left. |
| WDR-A18 | A count of 2 from an earlier day | The withdrawal passcode step opens | It says 1 try is left. |

## 11. Flow 5 — Changing the passcode

**Purpose.** Let the player replace the passcode while they still know the current one.

**Who and when.** A player with a passcode, in the real profile, from **Change passcode** in the Bảo mật section of the profile page. Diagram 6.

### 11.1 Steps

| # | The player does | The app does | The player sees |
|---|---|---|---|
| 1 | Taps **Change passcode**. | Shows the change modal. | One modal with three fields: the current passcode, the new passcode, and the new passcode again. |
| 2 | Enters the current passcode, enters a new 6-digit passcode twice, and taps **Update**. | Checks in this order: the two new entries match; the new passcode passes SET-11; the current passcode is right. The first check that fails gives its message. | If the two new entries differ: a message that the two codes do not match. If the current passcode is wrong: a message that the current passcode is wrong. If the new passcode breaks SET-11: a message to choose a passcode that is harder to guess. In every case nothing changes. |
| 3 | — | If all three checks pass: saves the new passcode. | A message that the passcode is changed. |

### 11.2 Rules

| ID | Rule | Source |
|---|---|---|
| CHG-1 | To change the passcode, the player must enter the current passcode correctly. | Owner |
| CHG-2 | The new passcode is exactly 6 digits. The player enters it twice and taps **Update**. Both entries must be the same. | Owner |
| CHG-3 | A wrong current passcode shows a message that it is wrong. Nothing changes. | Owner |
| CHG-4 | There is no limit on wrong tries in the change modal. They never lead to a ban and never change the wrong-passcode count. | Owner |
| CHG-5 | When the passcode is changed, a message says so. The old passcode stops working at once. | Owner for the message; Default for the second sentence |
| CHG-6 | The new passcode follows rule SET-11 (not six equal digits, not 123456 or 654321). | Default |
| CHG-7 | The app does not offer a way to turn the passcode off. | Default |
| CHG-8 | Changing the passcode sends no SMS, no email, no Telegram message and no in-app notification. | Owner |
| CHG-9 | Changing the bank account, a crypto wallet or the login password does not ask for the passcode. | Owner for the bank account; Default for the rest |
| CHG-10 | Changing the login password, or using Quên mật khẩu? on the login form, never changes or removes the passcode. | Default |
| CHG-11 | The server checks the current passcode and the new passcode on every change request. It refuses a new passcode that is not exactly 6 digits or breaks SET-11. The check is never done only on the screen. | Default |
| CHG-12 | A lost answer never changes rule CHG-3. If the new passcode was saved before the answer was lost, the old passcode no longer works. A second tap on **Update** with the old passcode shows the message that the current passcode is wrong. The new passcode is the one that works. | Default |

### 11.3 Edge cases

| ID | Case | What the app does | Source |
|---|---|---|---|
| CHG-E1 | The player leaves before tapping **Update**. | The passcode is unchanged. | Default |
| CHG-E2 | The connection drops after the player taps **Update**, and the player does not know which passcode now works. | The app shows its normal error message and the modal stays open. Rule CHG-12 applies. The passcode that opens the real profile at the next login is the saved one. | Owner for the error message; Default for the rest |
| CHG-E3 | Someone with an open session tries current passcodes again and again in the change modal. | No limit applies. The owner accepted this (CHG-4). | Owner |
| CHG-E4 | The player forgot the login password and uses Quên mật khẩu?. | The login password is reset as today. The passcode is the same and is asked at the next login. | Default |

### 11.4 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| CHG-A1 | A player with a passcode, in the real profile | They enter the current passcode, then a new passcode twice, and tap **Update** | A message says the passcode is changed. At the next login the new passcode opens the real profile and the old one opens the clean profile. |
| CHG-A2 | A player in the change modal | They enter a wrong current passcode 10 times, each time with a new passcode that is entered the same twice and passes SET-11 | Each time a message says it is wrong. Nothing changes. No ban follows. |
| CHG-A3 | A player entered the right current passcode and a new passcode | They enter a different passcode the second time and tap **Update** | A message says the two codes do not match. The passcode is unchanged. |
| CHG-A4 | A player with a passcode | They change the bank account, a crypto wallet or the login password | No passcode is asked. |
| CHG-A5 | A player with a passcode | They use Quên mật khẩu? and set a new login password | The login passcode step still shows at the next login, and the same passcode is right. |
| CHG-A6 | A player with a passcode | They look through the Bảo mật section | There is no option to turn the passcode off. |
| CHG-A7 | The player tapped **Update**, the new passcode was saved, but the answer was lost | They tap **Update** again in the same modal | The message that the current passcode is wrong shows. The new passcode is the one that works at the next login. |
| CHG-A8 | A player in the change modal | They enter 111111, 123456 or 654321 as the new passcode | The modal asks for a passcode that is harder to guess. The passcode is unchanged. |
| CHG-A9 | The player has just changed the passcode | They check SMS, email, Telegram and in-app notifications | No message was sent. |

## 12. Flow 6 — Resetting a forgotten passcode

**Status.** The owner has parked the reset design. The facts below are confirmed. Everything else about the reset — the screens, the entry point, the steps — is not specified here and must not be built from guesses or from older versions of the owner's specification.

### 12.1 Confirmed facts

| ID | Fact | Source |
|---|---|---|
| RST-1 | A player who forgot the passcode can reset it by OTP when the phone number is verified, or by contacting the support team. | Owner |
| RST-2 | Reset by SMS OTP is for a player the owner's specification describes as "Tier 1 beyond", with a verified phone number. This document reads that as Tier 1 or above. | Owner for the quoted wording; Default for the reading |
| RST-3 | Reset by Telegram OTP is for a player with a verified phone number. | Owner |
| RST-4 | A player whose phone number is not verified cannot use the OTP options. They are shown as disabled. | Owner |
| RST-5 | "Contact support" opens live chat. Any player who forgot the passcode can choose it. The support team's check is internal. | Owner |
| RST-6 | A player can request at most 3 OTPs per day for the reset. | Owner |

### 12.2 Limits the future design must respect

| ID | Limit | Source |
|---|---|---|
| RST-7 | The 3 OTP requests are counted per account. SMS and Telegram requests are counted together. The day is the calendar day in Vietnam time. | Default |
| RST-8 | At a 4th request in one day, no OTP is sent. The screen says the daily limit is reached and offers "contact support". | Default |
| RST-9 | A player with no tier and a verified number is offered Telegram and "contact support". The SMS option is not offered to them. | Default |
| RST-10 | The clean profile shows no reset button, no reset screen and no reset option. Live chat is the only route to a reset from there. It opens as on a new account (section 9.3). | Default |
| RST-11 | Resetting the passcode does not lift a ban and does not change the wrong-passcode count. | Default |
| RST-12 | The passcode feature is released only together with at least one working reset route. The minimum is the support route (RST-5). A player who forgot the passcode reaches it through live chat, which opens from the clean profile (section 9.3). | Default |
| RST-13 | A new passcode set by reset follows rules SET-3, SET-4 and SET-11. | Default |

### 12.3 Acceptance criteria

RST-A5 can be tested now. The others can be tested only when the owner's reset design exists.

| ID | Given | When | Then |
|---|---|---|---|
| RST-A1 | A player at Tier 1 or above with a verified number | They choose reset by SMS | An OTP is sent by SMS to the account's phone number. |
| RST-A2 | A player with a verified number | They choose reset by Telegram | An OTP is sent to the player's Telegram account. |
| RST-A3 | A player whose number is not verified | They reach the reset options | The OTP options are disabled. "Contact support" opens live chat. |
| RST-A4 | A player who already requested 3 OTPs today, by SMS or Telegram | They request another | No OTP is sent. The screen says the daily limit is reached and offers "contact support". |
| RST-A5 | The clean profile is open | The person looks through every page | No reset button, screen or option shows. Live chat opens as on a new account. |

## 13. Rules for every flow

| ID | Rule | Source |
|---|---|---|
| GEN-1 | A wrong passcode is reported to the player in two places only: the withdrawal passcode step and the change modal. Never at login. | Owner |
| GEN-2 | No support agent can see a passcode on any screen. | Default |
| GEN-3 | The support team explains the clean profile to a player case by case. Its process is its own. | Owner |
| GEN-4 | This feature adds no new SMS, email or Telegram message, apart from the reset OTP. The messages Yaobet already sends are unchanged, and they still arrive while the clean profile is open. | Default |
| GEN-5 | A network or server error at any passcode step shows the app's normal error message. Nothing is opened, saved or requested, unless the server finished the action before the answer was lost (SET-E3, WDR-E3, CHG-12). An entry the server did not receive is never counted as a wrong passcode. | Owner for the error message at a change of passcode; Default for the rest |
| GEN-6 | The passcode is stored so that nobody can read it back, including staff. It never appears in logs, analytics or the support screen. | Default |
| GEN-7 | Analytics sent from the browser are the same in the real profile and in the clean profile. Nothing sent from the device names the profile. | Default |
| GEN-8 | Every passcode field uses the number keypad on a phone. | Default |
| GEN-9 | Every screen in this document works at 375 px and at 1440 px wide, in Vietnamese. | Owner |
| GEN-10 | Every passcode field (login, withdrawal, setup, change) opens empty. Each field is marked so that the browser and password managers do not save it or fill it in. | Default |
| GEN-11 | For each account, the support screen shows: whether a passcode is set; when it was set or last changed; the wrong-passcode count; and, for a ban made under WDR-7, its reason and time (WDR-18). It never shows the passcode (GEN-2). | Default |
| GEN-12 | Every screen follows the Figma file of the design team. | Owner |

### 13.1 What each on-screen text must tell the player

Final wording is the designer's work. The table fixes the message, not the words.

| Where | What it must tell the player | Draft Vietnamese |
|---|---|---|
| Passcode field label (login, withdrawal, setup, change) | This is the passcode field. | Mã PIN |
| Invitation modal, title | You can protect your account with a passcode. | Bảo vệ tài khoản bằng mã PIN |
| Setup and change, when the two entries differ | The two codes do not match. Enter them again. | Hai mã không khớp. Vui lòng nhập lại. |
| End of setup | Your passcode is set. | Đã đặt mã PIN thành công. |
| End of change | Your passcode is changed. | Đã đổi mã PIN thành công. |
| Clean profile, on a blocked tap | The system is under maintenance. Come back later. | Hệ thống đang bảo trì. Vui lòng quay lại sau. |
| Withdrawal passcode step, wrong try 1 or 2 | The passcode is wrong. You have N tries left before the account is banned. | Designer |
| Withdrawal passcode step, wrong try 3 | The account is banned. Contact support. | Designer |
| Setup and change, guessable passcode | Choose a passcode that is harder to guess. | Designer |
| Withdrawal passcode step, when it opens after 1 or 2 wrong tries | How many tries are left before the account is banned. | Designer |
| Withdrawal page, after an error at the passcode step | Whether the withdrawal request was made or not. | Designer |

### 13.2 Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| GEN-A1 | A passcode was set, used at login and used at a withdrawal | A tester searches the logs, the analytics and the support screen | The passcode appears nowhere. |
| GEN-A2 | Each of the four passcode fields | It opens | It is empty and the browser offers no saved value. |

## 14. Risk register

Each risk has a solution. The solution is already written as a rule in this document, or it is an action for the team named in "Who acts".

| ID | Risk | Likelihood / Impact | Solution | Who acts | Source | What remains |
|---|---|---|---|---|---|---|
| RSK-1 | A player forgets the passcode. Every login then opens the clean profile, and the player cannot reach the real balance. | High / High | The feature is not released without a working reset route, reached through live chat from the clean profile (RST-12). Setup tells the player to remember the passcode (SET-7). | Product, back end, support | Default | The time the player waits for support. |
| RSK-2 | A player mistypes one digit at login, sees 0 đ and the maintenance message, and believes the money is gone. | High / Medium | Live chat works in the clean profile (section 9.3). Support explains case by case (GEN-3). Setup says the passcode is asked at every login (SET-7). | Front end, design, support | Owner for the support route; Default for the rest | More support contacts. The owner decided the app gives no cue. |
| RSK-3 | The clean profile hides real data only on the screen. The data still reaches the device, and an onlooker with basic tools reads it. | Medium / High | The server sends only new-account data to a clean-profile session (CLN-2, LOG-15). | Back end | Default | Nothing. |
| RSK-4 | Data kept on the phone from a real-profile session shows inside the clean profile: recently played games, an old balance, a page reached with the back button. | Medium / High | The app clears account data on the device at every logout and login (CLN-14). Test CLN-A10. | Front end | Default | Nothing. |
| RSK-5 | The team builds from the mock app in this repository and misses real login routes, withdrawal methods, data screens or outgoing messages. | High / High | Before estimating, the back-end team lists the real system's login routes, player-data sources, withdrawal methods and outgoing messages. Each item is matched to one rule in this document: LOG-10, section 9.3, WDR-14, GEN-4. The list also covers the existing ban: what a banned player sees at login, what happens to an open session at the moment of the ban, and how the support team lifts it. LOG-16, WDR-10 and WDR-A13 are checked against it. | Back end, product | Default | Items that nobody listed. |
| RSK-6 | Another way into the account (any login route other than the login form) skips the login passcode step. The real profile opens without the passcode. | Medium / High | Every new session goes through the login passcode step (LOG-10). No session exists before it is confirmed (LOG-11). | Back end | Owner for LOG-10; Default for LOG-11 | Nothing. |
| RSK-7 | A real player types the wrong secret 3 times at a withdrawal and is banned. The account has three secrets: login password, withdrawal password, passcode. | Medium / High | The step is labelled Mã PIN, accepts 6 digits only and uses the number keypad (WDR-E8). After tries 1 and 2 the message says how many tries are left (WDR-6). | Design, front end, back end | Default | A ban triggered on purpose from an open session (WDR-E7, accepted by the owner). |
| RSK-8 | A banned player does not know what happened or what to do next. | High / Medium | The message at the 3rd wrong try says the account is banned and to contact support (WDR-10). The support screen shows the reason for the ban (GEN-11, WDR-18). | Product, back end, support | Default | The time until support lifts the ban. |
| RSK-9 | A support agent, chatting with the person who holds the phone, tells them the real balance or that a passcode exists. | Medium / High | A chat opened from a clean-profile session shows a mark to the agent before any account data (CLN-16). | Back end, support | Default | The agent's judgement, which is the support team's process. |
| RSK-10 | A crypto or card withdrawal is made without the passcode, because the check exists only on the screen. | Low / High | The server refuses every such request without the right passcode, and keeps the count itself (WDR-11). Test WDR-A11. | Back end | Default | Nothing. |
| RSK-11 | A withdrawal method added later asks for no passcode, because "crypto or card" was written into the code as a fixed list. | Medium / High | One yes-or-no setting per method. A method with no value cannot go live (WDR-14). The team must not assume the passcode protects bank withdrawals (WDR-3). | Product, back end | Default | Nothing. |
| RSK-12 | A lost network answer leads to two withdrawal requests, or a time-out is counted as a wrong passcode and bans an honest player. | Medium / High | An entry the server did not receive never counts as a wrong try (GEN-5, WDR-17). After an error the app shows the true state of the withdrawal before another submit (WDR-E3). | Back end, front end | Default | Nothing. |
| RSK-13 | The clean profile differs from a truly new account in a small detail nobody listed. A careful onlooker notices. | High / Medium | Any unlisted screen shows what a new account shows (section 9.3). Testers compare the clean profile with an account created the same day, screen by screen; any difference other than the maintenance message is a defect (CLN-A11). | Test, front end, design | Default | The maintenance message on every blocked tap. The owner decided it. |
| RSK-14 | A pop-up or badge about a win, a deposit or a gift appears while the onlooker is watching the clean profile. | Medium / High | No balance change, badge, pop-up or counter about the real profile reaches a clean-profile session (CLN-12). | Back end, front end | Default | An SMS or Telegram message that arrives on the phone's lock screen. Those messages are unchanged (GEN-4). |
| RSK-15 | Something technical reveals which profile is open: the page address, data saved in the browser, how long the login takes, or analytics. | Medium / Medium | Only the server knows the profile (LOG-15). The server does the same work for a right and a wrong passcode, and the response times are compared in test LOG-A7 (LOG-8). Analytics are the same in both profiles (GEN-7). | Back end, front end | Default | Nothing. |
| RSK-16 | A passcode that is easy to guess (111111, 123456) is found quickly, because login allows unlimited tries. | Medium / High | Setup and change refuse the most guessable passcodes (SET-11, CHG-6). | Front end, back end | Default | A scripted run through all passcodes at login. The owner decided login has no limit. |
| RSK-17 | The browser saves the passcode and fills it in for the next person. | Medium / High | No passcode field is saved or filled in (GEN-10). Test LOG-A8. | Front end | Default | Nothing. |
| RSK-18 | A tester reports "a wrong passcode logs in" as a bug, and someone adds an error message or a lock. The purpose of the feature is undone. | Medium / High | The test plan states LOG-5, LOG-7 and LOG-8 as expected behaviour. An automatic test fails the build if login shows a message, a delay or a lock after a wrong passcode. | Test, front end | Owner for the rule; Default for the test | Nothing. |
| RSK-19 | Someone who knows the login password uses up the 3 daily OTPs, and the real player cannot reset by OTP that day. | Low / Medium | The limit is per account and per day; when it is reached the screen offers "contact support" (RST-7, RST-8). | Back end | Owner for the limit; Default for the rest | A one-day wait, or support. |
| RSK-20 | Stored passcodes are exposed through a copied database or a log. Six digits are quick to guess if stored weakly. | Low / High | The passcode is stored so nobody can read it back, and never written to logs, analytics or the support screen (GEN-6). | Back end | Default | Nothing. |
| RSK-21 | A developer builds a reset flow from guesses or from an older version of the owner's specification. | Medium / Medium | Section 12 says plainly what is confirmed and that the rest must not be built yet. | Product | Owner for parking the reset design; Default for the solution | The reset ships after the owner's design. |
| RSK-23 | A player leaves the real profile logged in. The next person who opens the app on that phone sees the real profile, and no passcode is asked (LOG-12). | High / High | The login passcode step protects the profile only after a logout, a session time-out or a login on another device. In an open session the passcode still protects withdrawals by crypto or card (WDR-1). The time-out is the platform's existing one (value set by the owner). The first setup screen tells the player to log out after each use (SET-14). | Design, back end | Default | A session left open inside the time-out. |

**Decided by the owner — the team must not "fix" these**

- Wrong passcodes at login and in the change modal are not limited.
- Anyone in an open session can set the first passcode, with no login password and no OTP.
- No message is sent when a passcode is set or changed.
- The app gives no cue after a wrong passcode at login, and does not explain the way back.
- Three wrong passcodes in a row at a crypto or card withdrawal ban the account, whoever typed them.
- Bank withdrawals do not ask for the passcode.
- A person who knows the passcode gets the real profile. The app adds no other check.

## Appendix — Sources

| Source | What it gives |
|---|---|
| The owner's specification "Account Passcode", version 1.2 | The business rules, the clean-profile list, the setup, change and withdrawal behaviour. |
| The owner's brief and answers of 11, 12, 17 and 18 November 2026 | Every "Owner" row that the specification does not hold. |
| `docs/biz/BUSINESS_CONTEXT_SOT.md` | The 5 VIP tiers; the screen sizes and the language. |
| The built Yaobet app | The names of existing screens: Bảo mật, Mật khẩu rút tiền, Đăng xuất, Quên mật khẩu?, two-step verification (Xác thực 2 bước). It is a mock and proves nothing about the real system. |
