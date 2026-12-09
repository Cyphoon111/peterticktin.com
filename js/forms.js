/* Booking form definitions. site.js renders each one as a single short page.
   Keep every form to the basics: it should take a visitor under a minute. */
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
  var CONTACT_NOTE = "By sending this request you agree to be contacted about it. Sending a request does not confirm Peter's availability.";

  function name() { return { type: "text", name: "name", label: "Name", required: true, half: true, autocomplete: "name" }; }
  function email() { return { type: "email", name: "email", label: "Email", required: true, half: true, autocomplete: "email" }; }
  function phone(required) {
    return { type: "tel", name: "phone", label: "Phone", required: !!required, optional: !required, half: true, autocomplete: "tel" };
  }
  function eventDate() {
    return { type: "text", name: "event_date", label: "Event date", required: true, half: true, placeholder: "e.g., March 14, 2027 or spring 2027" };
  }
  function eventLocation() {
    return { type: "text", name: "location", label: "Location", required: true, half: true, placeholder: "City and state, or virtual" };
  }
  function message(label, required) {
    return { type: "textarea", name: "message", label: label, required: !!required, optional: !required, maxlength: 1500 };
  }

  window.PT_FORMS = {
    honorarium: {
      kind: "honorarium application",
      eyebrow: "Honorarium appearance",
      title: "Apply for an honorarium appearance",
      intro: "A steeply discounted speaking rate Peter offers case by case to nonprofits, schools, veterans' groups, faith communities and civic organizations. The host covers Peter's travel, accommodations and a per diem.",
      fineprint: CONTACT_NOTE,
      fields: [
        name(),
        { type: "text", name: "organization", label: "Organization", required: true, half: true, autocomplete: "organization" },
        email(),
        phone(),
        { type: "select", name: "org_type", label: "Type of organization", required: true, options: ["Nonprofit", "School, college or university", "Veterans' or military organization", "Faith-based organization", "Civic or service club", "Other"] },
        eventDate(),
        eventLocation(),
        message("Tell us briefly about your event")
      ]
    },

    speaking: {
      kind: "speaking request",
      eyebrow: "Speaking engagement",
      title: "Book Peter to speak",
      intro: "Keynotes, galas, conferences, fireside chats and private events. Share a few details and we'll follow up with availability and terms.",
      fineprint: CONTACT_NOTE,
      fields: [
        name(),
        { type: "text", name: "organization", label: "Organization", required: true, half: true, autocomplete: "organization" },
        email(),
        phone(),
        eventDate(),
        eventLocation(),
        { type: "select", name: "topic", label: "Topic", optional: true, options: TALKS.concat(["Open to suggestions"]) },
        message("Anything else?")
      ]
    },

    news: {
      kind: "media request",
      eyebrow: "Media request",
      title: "Request a news appearance",
      intro: "For producers, bookers and reporters. On deadline? Say so below and we'll call you.",
      fineprint: CONTACT_NOTE,
      fields: [
        name(),
        { type: "text", name: "outlet", label: "Network and program", required: true, half: true, placeholder: "e.g., Fox News, Hannity" },
        email(),
        phone(true),
        { type: "text", name: "when", label: "When do you need Peter?", required: true, half: true, placeholder: "e.g., today at 7:15 PM ET" },
        { type: "select", name: "format", label: "Format", required: true, half: true, options: ["Live in studio", "Live remote (Zoom, Skype…)", "Taped interview", "Phone", "Print or digital quote"] },
        message("What's the story?", true)
      ]
    },

    podcast: {
      kind: "podcast invitation",
      eyebrow: "Podcast & show booking",
      title: "Invite Peter on your show",
      intro: "Audio, video and livestream shows. Peter has been a guest on The Roseanne Barr Podcast, Bannon's War Room, America's Mayor Live and many more.",
      fineprint: CONTACT_NOTE,
      fields: [
        name(),
        { type: "text", name: "show_name", label: "Show name", required: true, half: true },
        email(),
        phone(),
        { type: "url", name: "show_url", label: "Link to the show", optional: true, half: true, placeholder: "https://" },
        { type: "text", name: "preferred_date", label: "Preferred dates", optional: true, half: true, placeholder: "e.g., week of January 12" },
        message("What would you like to talk about?")
      ]
    },

    consulting: {
      route: "consulting", // delivered only to the consulting contact, not the booking team
      kind: "consulting request",
      eyebrow: "Consulting",
      title: "Request a consultation",
      intro: "Strategy sessions, private briefings and mentorship.",
      fineprint: "Consulting is strategic and educational. It is not legal representation, and sending this form does not create an attorney–client relationship, so please don't include confidential information.",
      fields: [
        name(),
        { type: "text", name: "organization", label: "Organization", optional: true, half: true, autocomplete: "organization" },
        email(),
        phone(),
        message("How can Peter help?", true),
        { type: "select", name: "budget", label: "Budget", optional: true, options: ["Under $5,000", "$5,000–$15,000", "$15,000–$50,000", "$50,000 or more", "Not sure yet"] }
      ]
    }
  };

  window.PT_TALKS = TALKS;
})();
