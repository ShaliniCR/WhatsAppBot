# UI Spec (React + Vite, plain CSS)

## Screens
Single page app, two-column layout on desktop:
- **Left / main: Mock clinic website** (`Website`): header with logo text "Srishti Dental", nav, hero with tagline
  "Transforming Your Smile, Transforming Your Life", services cards, timings and address, footer.
  A floating round WhatsApp button (56px, #25D366, white WhatsApp glyph, shadow) fixed bottom-right.
- **Phone frame** (`PhoneFrame`): opened by the floating button, slides in on the right (mobile: full screen).
  Contains the WhatsApp chat. Close via back arrow in the chat header.
- **Simulation panel** (`SimulationPanel`): a slim sidebar next to the phone, outside the frame, titled
  "Campaign Simulator", with 3 buttons (one per campaign from `GET /campaigns`) and a "Reset chat" link.
  Sending a campaign also opens the phone if closed.

## Components
| Component | Responsibility |
|---|---|
| `App` | layout, session id (localStorage `srishti_session_id`, uuid), open/close state, message list state |
| `Website` | mock site + `WhatsAppFab` |
| `ChatWindow` | header, message list, typing indicator, input bar |
| `ChatHeader` | back arrow, avatar (tooth logo on teal circle), name "Srishti Dental Clinic" + green verified badge, status "online" / "typing…", video/call/menu icons |
| `MessageBubble` | incoming/outgoing bubble with tail on the first bubble of a group, WhatsApp text formatting (`*bold*`, `_italic_`, `~strike~`, line breaks), time + ticks |
| `ReplyButtons` | interactive buttons attached under a campaign bubble, inside the same white card separated by a hairline, blue (#027EB5) text with a reply-arrow icon; disabled after one is tapped |
| `TypingIndicator` | white incoming bubble with three animated dots |
| `InputBar` | rounded white field with emoji and attach icons, camera icon; round green button that shows a mic when empty and a send arrow when text exists; Enter sends |
| `DateChip` | "TODAY" chip centred at the top; encryption notice chip |

## WhatsApp styling rules
- Font: `Segoe UI, Helvetica Neue, Helvetica, Lucida Grande, Arial, sans-serif`; message 14.2px, line-height 19px.
- Header: background `#008069`, white text, 59px tall; status text 13px, opacity .85.
- Wallpaper: `#EFEAE2` with the subtle doodle pattern (inline SVG pattern, low opacity).
- Outgoing bubble: `#D9FDD3`; incoming bubble: `#FFFFFF`; radius 7.5px; shadow `0 1px .5px rgba(11,20,26,.13)`;
  max width 80% of the chat; padding 6px 7px 8px 9px.
- Tails: 8×13px SVG tail on the top-left (incoming) / top-right (outgoing) of the first bubble in a consecutive group;
  that corner radius is 0.
- Meta: time 11px `#667781`, bottom-right inside the bubble, float with spacer so text wraps around it.
- Ticks (outgoing only): grey double tick (`#8696A0`) when delivered, blue double tick (`#53BDEB`) once the agent reply arrives.
- Input bar: background `#F0F2F5`; field white, radius 8px; send button `#00A884`, 42px circle.
- Reply buttons: white, full width under bubble text, 44px tall, text `#027EB5` 14px, separator `#E9EDEF`.
- Typing: header status changes to "typing…" and a bubble with 3 dots bouncing.
- Auto-scroll to bottom on new messages. Messages persist in localStorage so a refresh keeps the conversation.

## Accessibility
Buttons have `aria-label`s; input has a placeholder "Message"; focus visible.

## Responsive
≤ 900px: website full width; phone opens as full-screen overlay; simulation panel becomes a horizontal strip above the phone.
