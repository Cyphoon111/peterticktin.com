/* Booking form definitions. site.js renders these into the dialog. */
(function () {
  var TALKS = [
    "What Makes Trump Tick: The Man I've Known Since We Were Cadets",
    "November 22, 1963: Two Cadets, One Classroom, and the Day America Changed",
    "Take the Case No One Else Will: Courage, Conviction and Fighting for the Underdog",
    "Lawfare: Inside America's Highest-Stakes Legal Battles",
    "The Discipline of Winning: Leadership Lessons from Military School, the Courtroom and the Oval Office",
    "Restoring Trust: Elections, Evidence and the Rule of Law",
    "Sovereignty or Surrender: Globalism, the WEF and the Fight for America's Future"
  ];
  var ATTENDANCE = ["Under 100", "100–250", "250–500", "500–1,000", "1,000–5,000", "5,000 or more"];
  var FORMAT = ["In person", "Virtual", "Hybrid"];
  var IN_PERSON = { name: "format", values: ["In person", "Hybrid"] };
  var TIMEZONES = ["Eastern", "Central", "Mountain", "Pacific", "Alaska", "Hawaii", "Outside the U.S."];
  var HEARD = ["Television", "A podcast or radio show", "At an event", "Social media", "The book", "A referral", "Search engine", "Other"];

  function location(showIf) {
    return [
      { type: "text", name: "venue", label: "Venue", optional: true, half: true, showIf: showIf, autocomplete: "off" },
      { type: "text", name: "city", label: "City", required: true, half: true, showIf: showIf, autocomplete: "address-level2" },
      { type: "text", name: "state", label: "State / region", required: true, half: true, showIf: showIf, autocomplete: "address-level1" },
      { type: "text", name: "country", label: "Country", required: true, half: true, showIf: showIf, value: "United States", autocomplete: "country-name" }
    ];
  }

  function contact(opts) {
    opts = opts || {};
    var f = [
      { type: "text", name: "first_name", label: "First name", required: true, half: true, autocomplete: "given-name" },
      { type: "text", name: "last_name", label: "Last name", required: true, half: true, autocomplete: "family-name" },
      { type: "text", name: "role", label: opts.roleLabel || "Your title or role", required: true, half: true, placeholder: opts.rolePlaceholder || "", autocomplete: "organization-title" },
      { type: "text", name: "contact_organization", label: "Organization", required: !opts.orgOptional, optional: !!opts.orgOptional, half: true, autocomplete: "organization" },
      { type: "email", name: "email", label: "Email", required: true, half: true, autocomplete: "email" },
      { type: "tel", name: "phone", label: "Phone", required: !!opts.phoneRequired, optional: !opts.phoneRequired, half: true, autocomplete: "tel", hint: opts.phoneHint || "" },
      { type: "radio", name: "preferred_contact", label: "Best way to reach you", required: true, options: ["Email", "Phone call", "Text message"] },
      { type: "select", name: "heard_about", label: "How did you hear about Peter?", optional: true, options: HEARD }
    ];
    if (opts.extra) f = f.concat(opts.extra);
    f.push({ type: "consent", name: "consent", required: true, label: "I agree to be contacted about this request. I understand that submitting it does not confirm Peter's availability." });
    return f;
  }

  window.PT_FORMS = {
    honorarium: {
      kind: "honorarium application",
      eyebrow: "Honorarium appearance",
      title: "Apply for an honorarium appearance",
      intro: "An honorarium is a steeply discounted speaking rate that Peter offers on a case-by-case basis, usually to nonprofits, schools, veterans' organizations, faith communities and civic groups. The host organization is responsible for Peter's travel and accommodations, plus a per diem. Tell us about your organization and your event.",
      steps: [
        { title: "Your organization", fields: [
          { type: "text", name: "organization", label: "Organization name", required: true, autocomplete: "organization" },
          { type: "select", name: "org_type", label: "Type of organization", required: true, half: true, options: ["Nonprofit (501(c)(3))", "School, college or university", "Veterans' or military organization", "Faith-based organization", "Civic or service club (Rotary, Kiwanis, Lions…)", "Political club or committee", "Professional association", "Other"] },
          { type: "url", name: "org_website", label: "Website", optional: true, half: true, placeholder: "https://" },
          { type: "text", name: "org_type_other", label: "Please describe your organization", required: true, showIf: { name: "org_type", values: ["Other"] } },
          { type: "radio", name: "tax_exempt", label: "Is your organization tax-exempt?", required: true, options: ["Yes, 501(c)(3)", "Yes, another exempt status", "No", "Not sure"] },
          { type: "textarea", name: "mission", label: "Your organization's mission, in a few sentences", required: true, maxlength: 800 }
        ]},
        { title: "Your event", fields: [
          { type: "text", name: "event_name", label: "Event name", required: true, half: true },
          { type: "select", name: "event_type", label: "Type of event", required: true, half: true, options: ["Annual meeting", "Gala or fundraiser", "Conference", "Commencement or graduation", "Lecture or speaker series", "Veterans' or memorial ceremony", "Community forum", "Book event", "Other"] },
          { type: "date", name: "event_date", label: "Event date", required: true, half: true, future: true },
          { type: "radio", name: "date_flexibility", label: "Is the date flexible?", required: true, half: true, options: ["Fixed", "Flexible", "Open to suggestions"] },
          { type: "radio", name: "format", label: "Format", required: true, options: FORMAT }
        ].concat(location(IN_PERSON)).concat([
          { type: "select", name: "attendance", label: "Expected attendance", required: true, half: true, options: ATTENDANCE },
          { type: "select", name: "appearance_type", label: "Type of appearance", required: true, half: true, options: ["Keynote address", "Fireside chat or moderated Q&A", "Panel", "Remarks or greeting", "Book talk and signing", "Award presentation or acceptance"] },
          { type: "checkbox", name: "audience", label: "Who will be in the audience?", min: 1, options: ["Students", "Veterans and military families", "Faith community", "Business leaders", "Legal professionals", "Civic and political leaders", "General public"] },
          { type: "select", name: "topic", label: "Topic of interest", required: true, options: TALKS.concat(["Open to Peter's recommendation"]) }
        ])},
        { title: "Honorarium & logistics", fields: [
          { type: "note", text: "How an honorarium works: it is a steeply discounted rate, approved case by case. In addition to the honorarium, your organization is responsible for Peter's travel and accommodations, plus a per diem." },
          { type: "select", name: "honorarium", label: "Honorarium offered", required: true, half: true, options: ["Under $1,000", "$1,000–$2,500", "$2,500–$5,000", "$5,000–$10,000", "Over $10,000", "Not yet determined"] },
          { type: "text", name: "airport", label: "Nearest major airport to the venue", optional: true, half: true, showIf: IN_PERSON },
          { type: "consent", name: "honorarium_terms", required: true, summary: "Agreed to cover Peter's travel, accommodations and per diem (and understands the honorarium is a discounted, case-by-case rate)", label: "On behalf of my organization, I agree to cover Peter's travel, accommodations and a per diem in addition to the honorarium. I understand an honorarium is a steeply discounted rate approved case by case." },
          { type: "radio", name: "book_purchase", label: "Would your organization buy copies of What Makes Trump Tick for attendees?", required: true, options: ["Yes", "Possibly", "No"] },
          { type: "checkbox", name: "coverage", label: "Will the appearance be…", optional: true, options: ["Livestreamed", "Recorded", "Open to press", "Closed to press"] },
          { type: "text", name: "other_speakers", label: "Other confirmed speakers", optional: true },
          { type: "textarea", name: "why_peter", label: "Why is Peter the right speaker for your audience?", required: true, maxlength: 1200 }
        ]},
        { title: "Your details", fields: contact() }
      ]
    },

    speaking: {
      kind: "speaking request",
      eyebrow: "Speaking engagement",
      title: "Book Peter to speak",
      intro: "Keynotes, galas, conferences, fireside chats and private events. Share the essentials and we'll follow up with availability and terms.",
      steps: [
        { title: "Your event", fields: [
          { type: "text", name: "organization", label: "Organization or host", required: true, half: true, autocomplete: "organization" },
          { type: "text", name: "event_name", label: "Event name", required: true, half: true },
          { type: "select", name: "event_type", label: "Type of event", required: true, options: ["Conference or convention", "Corporate meeting or leadership retreat", "Sales kickoff", "Association or industry event", "Gala or fundraiser", "University or law school", "Bar association or CLE program", "Political or civic event", "Faith-based event", "Private or VIP event", "Other"] },
          { type: "date", name: "event_date", label: "Event date", required: true, half: true, future: true },
          { type: "radio", name: "date_flexibility", label: "Is the date flexible?", required: true, half: true, options: ["Fixed", "Flexible", "Open to suggestions"] },
          { type: "radio", name: "format", label: "Format", required: true, options: FORMAT }
        ].concat(location(IN_PERSON)).concat([
          { type: "url", name: "event_website", label: "Event website", optional: true, placeholder: "https://" }
        ])},
        { title: "The program", fields: [
          { type: "select", name: "engagement", label: "Type of engagement", required: true, half: true, options: ["Keynote", "Fireside chat", "Moderated Q&A", "Panel", "Workshop or masterclass", "Book event and signing", "Commencement address", "Executive roundtable or private briefing"] },
          { type: "select", name: "length", label: "Program length", required: true, half: true, options: ["Up to 20 minutes", "30 minutes", "45 minutes", "60 minutes", "90 minutes or more", "Half day", "Full day"] },
          { type: "select", name: "topic", label: "Topic", required: true, options: TALKS.concat(["A custom topic"]) },
          { type: "textarea", name: "topic_custom", label: "Describe the topic you have in mind", required: true, showIf: { name: "topic", values: ["A custom topic"] }, maxlength: 1000 },
          { type: "select", name: "attendance", label: "Expected attendance", required: true, half: true, options: ATTENDANCE },
          { type: "select", name: "audience_level", label: "Audience seniority", optional: true, half: true, options: ["C-suite and boards", "Senior leaders", "Mixed professional", "Students", "General public"] },
          { type: "checkbox", name: "audience", label: "Who will be in the audience?", min: 1, options: ["Executives", "Business owners", "Legal professionals", "Students", "Veterans and military", "Political and civic leaders", "Faith community", "General public", "Media"] },
          { type: "checkbox", name: "extras", label: "Would you like any of these?", optional: true, options: ["VIP reception or meet-and-greet", "Book signing", "Books for every attendee", "Photo line", "On-site media interviews", "Recording or livestream rights"] },
          { type: "text", name: "other_speakers", label: "Past or confirmed speakers at this event", optional: true }
        ]},
        { title: "Budget & timing", fields: [
          { type: "select", name: "fee_budget", label: "Speaker fee budget", required: true, half: true, options: ["Under $10,000", "$10,000–$25,000", "$25,000–$50,000", "$50,000–$75,000", "$75,000 or more", "Please send fee information"] },
          { type: "radio", name: "travel", label: "Will the host cover travel and lodging?", required: true, half: true, options: ["Yes", "Partly", "No", "To be discussed"], showIf: IN_PERSON },
          { type: "note", text: "Working with a smaller budget? Nonprofits, schools and civic groups can apply for an honorarium appearance instead.", showIf: { name: "fee_budget", values: ["Under $10,000"] } },
          { type: "radio", name: "decision_maker", label: "Your role in the decision", required: true, options: ["I make the final decision", "I'm part of a committee", "I'm gathering information for someone else"] },
          { type: "select", name: "timeline", label: "When do you plan to confirm a speaker?", required: true, options: ["Ready to confirm now", "Within 30 days", "In 1–3 months", "Just researching"] },
          { type: "textarea", name: "notes", label: "Anything else we should know?", optional: true, maxlength: 1500 }
        ]},
        { title: "Your details", fields: contact() }
      ]
    },

    news: {
      kind: "media request",
      eyebrow: "Media request",
      title: "Request a news appearance",
      intro: "For producers, bookers and reporters. On deadline or breaking news? Choose \"Breaking: today\" and include a phone number.",
      steps: [
        { title: "Outlet & story", fields: [
          { type: "text", name: "outlet", label: "Network or outlet", required: true, half: true, placeholder: "e.g., Fox News" },
          { type: "text", name: "program", label: "Program or publication", required: true, half: true },
          { type: "radio", name: "medium", label: "Medium", required: true, options: ["Television", "Radio", "Print", "Digital", "Documentary or film"] },
          { type: "select", name: "segment", label: "Type of segment", required: true, half: true, options: ["Live interview", "Taped interview", "Panel or debate", "Quote or statement", "Background briefing", "Documentary interview"] },
          { type: "select", name: "reach", label: "Audience", required: true, half: true, options: ["Local", "Regional", "National", "International"] },
          { type: "select", name: "topic_area", label: "Subject", required: true, options: ["President Trump and their friendship", "What Makes Trump Tick (the book)", "Tina Peters", "Elections and election integrity", "Lawfare and the courts", "Coomer v. Byrne and free speech", "The presidential pardon power", "Breaking news", "Other"] },
          { type: "textarea", name: "angle", label: "Story angle and the questions you plan to ask", required: true, maxlength: 1500 },
          { type: "text", name: "other_guests", label: "Other guests on the segment", optional: true }
        ]},
        { title: "Timing & format", fields: [
          { type: "radio", name: "urgency", label: "How soon?", required: true, options: ["Breaking: today", "Within 48 hours", "This week", "Flexible"] },
          { type: "date", name: "air_date", label: "Requested date", required: true, half: true, future: true },
          { type: "text", name: "air_time", label: "Requested time", required: true, half: true, placeholder: "e.g., 7:15 PM" },
          { type: "select", name: "timezone", label: "Time zone", required: true, half: true, options: TIMEZONES },
          { type: "radio", name: "live", label: "Live or pre-recorded?", required: true, half: true, options: ["Live", "Pre-recorded", "Either"] },
          { type: "radio", name: "location", label: "Where?", required: true, options: ["In studio", "Remote (Zoom, Skype, etc.)", "Phone", "At Peter's office"] },
          { type: "text", name: "studio_address", label: "Studio address", required: true, showIf: { name: "location", values: ["In studio"] } },
          { type: "select", name: "segment_length", label: "Segment length", required: true, options: ["Under 5 minutes", "5–10 minutes", "10–20 minutes", "20 minutes or more"] }
        ]},
        { title: "Your details", fields: contact({ roleLabel: "Your role", rolePlaceholder: "Producer, booker, reporter…", phoneRequired: true, phoneHint: "We may call for breaking-news requests.", orgOptional: true }) }
      ]
    },

    podcast: {
      kind: "podcast invitation",
      eyebrow: "Podcast & show booking",
      title: "Invite Peter on your show",
      intro: "Audio, video and livestream shows. Peter has been a guest on The Roseanne Barr Podcast, Bannon's War Room, America's Mayor Live and many more.",
      steps: [
        { title: "Your show", fields: [
          { type: "text", name: "show_name", label: "Show name", required: true, half: true },
          { type: "text", name: "host", label: "Host name(s)", required: true, half: true },
          { type: "url", name: "show_url", label: "Link to the show", required: true, placeholder: "Apple, Spotify, YouTube, Rumble or your website" },
          { type: "checkbox", name: "platforms", label: "Where does it air?", min: 1, options: ["Apple Podcasts", "Spotify", "YouTube", "Rumble", "X", "iHeartRadio", "Radio", "Other"] },
          { type: "radio", name: "show_format", label: "Format", required: true, options: ["Audio only", "Video and audio", "Live stream"] },
          { type: "select", name: "audience_size", label: "Average audience per episode", required: true, half: true, options: ["Under 1,000", "1,000–10,000", "10,000–50,000", "50,000–250,000", "250,000 or more"] },
          { type: "text", name: "notable_guests", label: "Recent notable guests", optional: true, half: true }
        ]},
        { title: "The episode", fields: [
          { type: "checkbox", name: "topics", label: "What would you like to talk about?", min: 1, options: ["Growing up with Donald Trump", "What Makes Trump Tick", "Leadership and character", "Courage and fighting for the underdog", "Elections", "Lawfare and the courts", "Tina Peters", "Staying in the arena for 50+ years", "Something else"] },
          { type: "textarea", name: "angle", label: "Episode angle", required: true, maxlength: 1200 },
          { type: "radio", name: "recording", label: "Recording", required: true, half: true, options: ["Remote", "In studio"] },
          { type: "select", name: "episode_length", label: "Interview length", required: true, half: true, options: ["15–30 minutes", "30–60 minutes", "60–90 minutes", "90 minutes or more"] },
          { type: "text", name: "studio_location", label: "Studio address", required: true, showIf: { name: "recording", values: ["In studio"] } },
          { type: "text", name: "recording_tool", label: "Recording platform", optional: true, placeholder: "Zoom, Riverside, StreamYard…", showIf: { name: "recording", values: ["Remote"] } },
          { type: "date", name: "preferred_date", label: "Preferred date", required: true, half: true, future: true },
          { type: "select", name: "timezone", label: "Your time zone", required: true, half: true, options: TIMEZONES },
          { type: "text", name: "time_window", label: "Times that work for you", optional: true, half: true, placeholder: "e.g., weekdays 2–5 PM" },
          { type: "text", name: "release", label: "Expected release date", optional: true, half: true }
        ]},
        { title: "Your details", fields: contact({ roleLabel: "Your role", rolePlaceholder: "Host, producer, booker…", orgOptional: true }) }
      ]
    },

    consulting: {
      route: "consulting", // delivered only to the consulting contact, not the booking team
      kind: "consulting request",
      eyebrow: "Consulting",
      title: "Request a consultation",
      intro: "Strategy sessions, private briefings and mentorship. Consulting is strategic and educational. It is not legal representation.",
      steps: [
        { title: "What you need", fields: [
          { type: "checkbox", name: "areas", label: "Areas of interest", min: 1, options: ["Crisis and media strategy", "Executive or board briefing", "Political and civic strategy", "Leadership and life strategy", "Business strategy and negotiation", "Young lawyers and firm building", "Film, documentary or book project", "Other"] },
          { type: "select", name: "client_type", label: "You are…", required: true, half: true, options: ["An individual", "A business or corporation", "A campaign, PAC or party committee", "A nonprofit", "A media or production company", "A law firm", "Other"] },
          { type: "text", name: "organization", label: "Organization", optional: true, half: true, autocomplete: "organization" },
          { type: "text", name: "industry", label: "Industry", optional: true },
          { type: "textarea", name: "goals", label: "What would you like to accomplish?", required: true, maxlength: 2000, hint: "Please don't include confidential details here." }
        ]},
        { title: "The engagement", fields: [
          { type: "radio", name: "engagement", label: "Type of engagement", required: true, options: ["One-time strategy session", "Project-based", "Ongoing advisory (retainer)", "Workshop for a team"] },
          { type: "radio", name: "meeting", label: "Preferred meeting format", required: true, options: ["In person", "Video call", "Phone"] },
          { type: "text", name: "meeting_location", label: "Where would you like to meet?", required: true, showIf: { name: "meeting", values: ["In person"] } },
          { type: "select", name: "timeline", label: "Timeline", required: true, half: true, options: ["Urgent: within a week", "Within 30 days", "In 1–3 months", "Flexible"] },
          { type: "select", name: "budget", label: "Budget", required: true, half: true, options: ["Under $5,000", "$5,000–$15,000", "$15,000–$50,000", "$50,000 or more", "Not sure yet"] }
        ]},
        { title: "Your details", fields: contact({ orgOptional: true, extra: [
          { type: "consent", name: "not_legal_advice", required: true, summary: "Acknowledged: not legal representation", label: "I understand that consulting is not legal representation, that this form does not create an attorney–client relationship, and that I should not send confidential information through it." }
        ]}) }
      ]
    }
  };

  window.PT_TALKS = TALKS;
})();
