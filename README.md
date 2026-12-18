# CuriosityCorner
A website dedicated to answer the questions that arises when we see and observe the beauty of the universe. To answer that 'WHY' factor.
<br>
<hr>

![Curiosity Corner Logo](WebsiteLogo.png)

**Complex Things, Simply Explained**

Curiosity Corner is an educational website that breaks down complex topics in science, technology, nature, and space into simple, easy-to-understand explanations. Perfect for curious minds of all ages!

---

## 🌟 Features

- **Simple Explanations**: Complex concepts explained in plain language
- **Fun Analogies**: Real-world comparisons that make learning relatable
- **Step-by-Step Breakdowns**: Easy-to-follow processes for understanding how things work
- **Interactive Search**: Quickly find topics you're curious about
- **Multiple Categories**: Organized content across Science, Technology, Nature, and Space
- **Contact Form**: Submit your own questions and topic requests with built-in validation
- **Responsive Design**: Beautiful dark-themed interface optimized for all devices
- **Smooth Navigation**: Seamless scrolling between sections

---

## 📂 Project Structure

```
├── public/                 # The website (only this folder is served)
│   ├── index.html          # Topics: search, filters, expandable answer cards
│   ├── about.html
│   ├── contact.html        # Question form (sends email via Resend)
│   ├── topics.js           # ALL topic content - add new topics here
│   ├── script.js           # UI + forms
│   └── style.css
├── lib/contact.js          # Contact form validation + Resend emails
├── lib/subscribe.js        # Newsletter signup + Resend audience/welcome email
├── lib/email/              # The email design system
│   ├── theme.js            # Colours, fonts, small helpers
│   ├── layout.js           # Shell + reusable blocks (cards, buttons, steps)
│   ├── messages.js         # The four emails: subject, HTML and plain text
│   ├── assets.js           # Logo, sent inline as a cid: attachment
│   └── assets/logo.png
├── lib/topics.js           # Reads public/topics.js so emails can link to real answers
├── scripts/preview-emails.js # Writes every email to HTML files for a quick look
├── api/                    # Vercel serverless entries (optional)
├── server.js               # Express server
├── test/                   # Tests (mocked Resend): npm test
└── .env.example            # Config template
```

### Adding a topic
Open `public/topics.js`, copy any entry in the `TOPICS` list and edit the text. Categories: `science`, `technology`, `nature`, `space`.

### Newsletter
The footer form on every page calls `/api/subscribe`. To also store subscribers in Resend, create an audience at <https://resend.com/audiences> and put its ID in `RESEND_AUDIENCE_ID`; you can then send broadcasts from the Resend dashboard. Without it, you get an email for each new subscriber.

---

## 🚀 Getting Started

Requires Node.js 18+.

```bash
npm install
cp .env.example .env     # then edit .env
npm start                # http://localhost:3000
```

### Email setup (Resend)

| Variable | Meaning |
|---|---|
| `RESEND_API_KEY` | Your Resend API key (keep secret, never commit `.env`) |
| `OWNER_EMAIL` | Inbox that receives topic requests |
| `MAIL_FROM` | Sender, e.g. `Curiosity Corner <hello@yourdomain.com>` |
| `SEND_CONFIRMATION` | `true`/`false` - auto-reply to the visitor |
| `SITE_URL` | Where the site lives; links inside emails point here |
| `RESEND_AUDIENCE_ID` | Optional: store newsletter subscribers in a Resend audience |

**Important:** until you verify a domain at <https://resend.com/domains>, keep `MAIL_FROM=Curiosity Corner <onboarding@resend.dev>` and set `OWNER_EMAIL` to the email you registered on Resend - Resend only delivers test-sender mail to that address. The visitor confirmation email will only reach real visitors after domain verification.

### Emails

Four emails are sent, all built from the same design system in `lib/email/`:

| Email | Goes to | File |
|---|---|---|
| New question | you (`OWNER_EMAIL`) | `lib/email/messages.js` → `ownerRequestEmail` |
| "Got it" confirmation | the visitor | `visitorConfirmationEmail` |
| New subscriber | you | `ownerSubscriberEmail` |
| Welcome | the subscriber | `welcomeEmail` |

Each one opens with the centred logo lockup on a dark band, then the question in serif italic, sticker-style cards with a coloured offset shadow, and a dark footer. The confirmation email also shows a "fun fact while you wait" pulled from the topic library, and every email ends with "Made with ♥ by Ythaen · ythaen.tech". Every email has a plain-text twin for people (and spam filters) who prefer text.

- **Preview without sending:** `npm run preview:emails` writes `owner-request.html`, `visitor-confirmation.html`, `owner-subscriber.html` and `welcome.html` into a `preview/` folder (open them in a browser). Change the sample name and question at the top of `scripts/preview-emails.js`.
- **Editing copy:** the text lives in `lib/email/messages.js`. Layout blocks are in `layout.js`; colours and fonts in `theme.js`.
- **Replies:** visitor emails set `Reply-To: OWNER_EMAIL`, so a visitor hitting Reply reaches you, not `littlewhy@`.
- **Images:** the logo is attached inline (`cid:cc-logo`), so it shows without the site being public. Outlook desktop may show it as a small attachment chip; the alt text still reads "Curiosity Corner".
- **Credit line:** set in `lib/email/layout.js` (`CREDIT_NAME`, `CREDIT_URL`), shown under every email.
- **Suggested topics:** the confirmation and welcome emails link to real answers from `public/topics.js`. If that file can't be read (some serverless hosts), those blocks are skipped.

### Deploying
- **Any Node host** (Render, Railway, a VPS): run `npm start`, set the env vars in the host's dashboard.
- **Cloudflare Pages**: build command empty, output directory `public`. The `functions/` folder becomes `/api/contact` and `/api/subscribe` automatically. Add `RESEND_API_KEY`, `OWNER_EMAIL`, `MAIL_FROM`, `SITE_URL` (and optionally `SEND_CONFIRMATION`, `RESEND_AUDIENCE_ID`) under Settings > Variables and Secrets, then redeploy.
- **Vercel**: `public/` is static and `api/contact.js` is the function; set the env vars in project settings.

Tests: `npm test`

---

## 📖 Pages Overview

### Home Page (`index.html`)
- Hero section with search functionality
- Four main categories: Science, Technology, Nature, and Space
- Multiple explanation cards with:
  - Simple answers
  - Relatable analogies
  - Step-by-step explanations
  - Fun facts

**Current Topics Include:**
- How Do Magnets Work?
- Why Is the Sky Blue?
- How Does WiFi Work?
- What Is a QR Code?
- Why Do Leaves Change Color?
- Why Do Stars Twinkle?

### About Page (`about.html`)
- Mission and vision of Curiosity Corner
- Explanation of the teaching approach
- Target audience information
- Call-to-action to submit questions

### Contact Page (`contact.html`)
- Topic request form with validation
- Fields for name, email, topic, category, and additional details
- Emails sent through [Resend](https://resend.com): you get the request in your inbox (Reply goes straight to the visitor) and the visitor gets a confirmation

---

## 🎨 Design Features

### Color Scheme
- **Background**: Dark theme (#141414)
- **Primary Accent**: Blue (#4a9eff)
- **Secondary Accent**: Purple (#6e4aff)
- **Content Cards**: Dark gray (#2d2d2d)
- **Text**: Light gray (#e0e0e0)

### Typography
- **Headings**: Playfair Display (serif)
- **Body Text**: Figtree (sans-serif)

### Key UI Elements
- Sticky navigation with logo
- Rounded, bordered content cards
- Color-coded explanation sections
- Smooth hover effects
- Responsive grid layouts

---

## ⚙️ Functionality

### Search Feature
- Real-time filtering of explanation cards
- Case-insensitive search
- Shows/hides cards based on search terms

### Form Validation
The contact form includes comprehensive validation:
- ✅ Name validation (letters and spaces only)
- ✅ Email format validation
- ✅ Topic length validation (minimum 3 characters)
- ✅ Required field checking
- ✅ Category selection validation

### Smooth Scrolling
- Automatic smooth scroll when clicking category cards
- Enhanced user experience for navigation

---

## 🛠️ Technologies Used

- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with Flexbox and Grid
- **JavaScript (ES6)**: Interactive features and validation
- **Google Fonts**: Playfair Display and Figtree
- **Node.js + Express**: tiny backend for the contact form
- **Resend**: transactional email

---

## 📱 Responsive Design

The website is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Add New Topics**: Submit pull requests with new explanation cards
2. **Improve Explanations**: Make existing content even simpler
3. **Fix Bugs**: Report or fix any issues you find
4. **Enhance Design**: Suggest UI/UX improvements

### How to Contribute

1. Fork the repository
2. Create a new branch (`git checkout -b feature/new-topic`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add new topic: [Topic Name]'`)
5. Push to the branch (`git push origin feature/new-topic`)
6. Open a Pull Request

---

## 📝 Adding New Topics

To add a new explanation card, follow this template in the appropriate section:

```html
<div class="explanation-card">
    <h4>Your Topic Title?</h4>
    <p class="simple-answer"><strong>Simple Answer:</strong> One-sentence explanation</p>
    <p class="analogy"><strong>Think of it like:</strong> Relatable real-world comparison</p>
    <div class="steps">
        <strong>How it works:</strong>
        <ol>
            <li>Step 1</li>
            <li>Step 2</li>
            <li>Step 3</li>
            <li>Step 4</li>
        </ol>
    </div>
    <p class="fun-fact"><strong>Fun Fact:</strong> Interesting related fact!</p>
</div>
```

---

## 🔮 Future Enhancements

- [ ] Add more topics across all categories
- [ ] Include images and diagrams
- [ ] Add video explanations
- [ ] Create interactive quizzes
- [ ] Implement user accounts and favorites
- [ ] Add comment sections for discussions
- [ ] Multi-language support
- [ ] Dark/Light theme toggle
- [ ] Topic voting system

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👥 Team

**Made with ❤️ by Ythaen** — <https://ythaen.tech>

---

## 📧 Contact

Have questions or suggestions? Use our [Contact Form](contact.html) or reach out to us!

---

## 🙏 Acknowledgments

- Google Fonts for typography
- Resend for email delivery
- All curious minds who inspire us to simplify complex topics

---

## 📊 Project Stats

- **Categories**: 4 (Science, Technology, Nature, Space)
- **Topics**: 6+ and growing
- **Pages**: 3 (Home, About, Contact)
- **Lines of Code**: ~800+
- **Dependencies**: express, resend, dotenv, express-rate-limit

---

**Remember**: Curiosity is the key to learning! 🔑✨

*Keep exploring, keep asking, keep learning!*
