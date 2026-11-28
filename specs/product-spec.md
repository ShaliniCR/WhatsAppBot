# Product Spec: Srishti Dental WhatsApp Agent (Simulation)

## 1. Problem
Srishti Dental Clinic (Madhapur, Hyderabad) wants an AI agent on its WhatsApp Business account that
(a) answers enquiries from website visitors and (b) follows up on marketing campaigns. The real
WhatsApp Business API is not available, so the whole experience is simulated in a web app.

## 2. Users
| User | Description | Goal |
|---|---|---|
| Website visitor / prospective patient | Lands on the clinic website, taps the WhatsApp icon | Get quick, correct answers about services, doctor, timings, location, cost, booking |
| Campaign recipient | Existing contact who receives a campaign broadcast | Understand the offer, decide, and book (or decline without being pestered) |
| Clinic staff / evaluator | Uses the simulation panel | Trigger campaigns and watch the agent behave correctly |

## 3. Goals
- G1. Accurate, grounded answers from the clinic knowledge file. No invented prices or facts.
- G2. Campaign-aware replies: button taps and free-text questions after a campaign use that campaign's details.
- G3. A UI that looks and feels like WhatsApp.
- G4. Every conversation leads gently toward booking (WhatsApp/phone), never pushy.

Non-goals: real booking system, real WhatsApp delivery, authentication, persistent database.

## 4. User journeys

### J1. Website to WhatsApp enquiry (Requirement 1)
1. Visitor opens the mock clinic website.
2. Visitor taps the floating green WhatsApp button (bottom right).
3. The WhatsApp chat screen opens with "Srishti Dental Clinic" in the header and a greeting from the business.
4. Visitor asks e.g. "What are your timings?" and sees a typing indicator, then the reply.
5. Visitor asks follow-ups ("And on Sunday?"); the agent remembers context.
6. Visitor asks "How much is a root canal?"; the agent explains prices are given after consultation and offers to book / shares the number.

### J2. Campaign follow-up, interested (Requirement 2)
1. Staff clicks a campaign button in the simulation panel (e.g. "Teeth Whitening Festive Offer").
2. The campaign message appears in the chat as an incoming business message with two reply buttons: "I'm Interested" and "Not Interested".
3. User taps "I'm Interested". The tap appears as an outgoing message; the buttons on that campaign message become disabled.
4. Agent acknowledges, summarises the key offer details, and asks for a preferred day/time to book.
5. User asks "Is it valid in January?"; the agent answers from that campaign's validity.

### J3. Campaign follow-up, not interested
1-2. As J2.
3. User taps "Not Interested".
4. Agent replies politely and briefly, optionally asks for a reason, and makes no further offer.
5. If the user later asks something, the agent answers normally without re-pitching.

### J4. Switching campaigns
Staff sends campaign A, then campaign B. Free-text questions now refer to campaign B (the most recent).
Button taps on an older message refer to the campaign that message belongs to.

### J5. Off-topic / unknown
User asks "Do you accept Star Health insurance?" or "Who won the cricket match?". The agent says it does not
have that information (or that it can only help with Srishti Dental), and points to the clinic phone/WhatsApp.

## 5. Acceptance criteria
- AC1. Mock website shows a floating WhatsApp icon; clicking it opens the chat screen.
- AC2. Chat header shows avatar, "Srishti Dental Clinic", business status line; wallpaper, bubbles with tails, timestamps, ticks, typing indicator and input bar are present.
- AC3. Questions about services, timings (Mon closed, Tue-Sat 9-8, Sun 11-5), location (Madhapur address), doctor (Dr. A. Manasa) are answered correctly.
- AC4. Asking for a regular treatment price never yields a number; the reply offers a consultation and the phone/WhatsApp number.
- AC5. Simulation panel has exactly 3 campaign buttons; each sends a campaign message with exactly 2 buttons.
- AC6. "I'm Interested" reply references that campaign and guides to booking; a follow-up question is answered with that campaign's details.
- AC7. "Not Interested" reply is polite, at most ~2 short sentences, and contains no further pitch.
- AC8. Unknown/off-topic questions do not produce invented facts.
- AC9. Agent remembers earlier messages within a session; a page refresh keeps the same session id (stored in the browser) and the app keeps working.
- AC10. Backend exposes `GET /health`; API key is read from the environment only and never committed.
- AC11. If the model call fails (no key, network), the user gets a polite fallback message with the clinic phone number, not a crash.

## 6. Data decisions
- Business facts come from the clinic knowledge base (`backend/app/data/clinic.json`).
- The clinic does not publish treatment prices; the agent therefore never quotes regular treatment prices.
- Campaign offers are clinic-defined promotions (`backend/app/data/campaigns.json`); their offer prices,
  dates and terms are published in the campaign itself and may be quoted.
- Insurance, parking, email are not published: the agent says it isn't sure and refers to the clinic.
