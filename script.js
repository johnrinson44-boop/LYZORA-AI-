
"use strict";

const $ = (id) => document.getElementById(id);

const STORAGE = {
  theme: "ytGrowTheme",
  channel: "ytGrowChannelLink",
  ideas: "ytGrowSavedIdeas",
  notes: "ytGrowNotes"
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    alert("This browser could not save the information. Check your browser storage settings.");
  }
}

function showMessage(element, message) {
  if (element) element.textContent = message;
}

function showButton(id, visible) {
  const button = $(id);
  if (button) button.classList.toggle("hidden", !visible);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    alert("Copied successfully! 📋");
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = value;
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    alert(copied ? "Copied successfully! 📋" : "Copy was not available in this browser.");
  }
}

/* NAVIGATION */

const pageTitles = {
  dashboard: "Dashboard",
  analyzer: "Channel Checker",
  studio: "Content Studio",
  seo: "SEO Assistant",
  hashtags: "Hashtag Generator",
  tracker: "Growth Notes",
  library: "Saved Ideas",
  about: "About",
  help: "Help & Privacy"
};

function openPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active-page", page.id === pageId);
  });

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });

  showMessage($("pageTitle"), pageTitles[pageId] || "LYZORA-AI");

  if (pageId === "library") renderSavedIdeas();
  if (pageId === "tracker") renderGrowthNotes();
}

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => openPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => openPage(button.dataset.go));
});

/* THEME */

if (readStorage(STORAGE.theme, "dark") === "light") {
  document.body.classList.add("light-mode");
}

if ($("themeButton")) {
  $("themeButton").addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    saveStorage(
      STORAGE.theme,
      document.body.classList.contains("light-mode") ? "light" : "dark"
    );
  });
}

/* CHANNEL LINK CHECKER */

let checkedChannelUrl = "";

function normalizeChannelUrl(rawValue) {
  let value = rawValue.trim();

  if (!value) {
    throw new Error("Please enter your YouTube channel URL.");
  }

  if (!/^https?:\/\//i.test(value)) {
    value = "https://" + value;
  }

  let parsed;

  try {
    parsed = new URL(value);
  } catch (error) {
    throw new Error("That does not look like a valid web link. Check it and try again.");
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (!["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
    throw new Error("Please use a youtube.com channel URL.");
  }

  const path = parsed.pathname.replace(/\/+$/, "");

  const isChannelPath =
    /^\/@[a-zA-Z0-9._-]+$/.test(path) ||
    /^\/(channel|c|user)\/[a-zA-Z0-9._-]+$/i.test(path);

  if (!isChannelPath) {
    throw new Error(
      "Please enter a channel link such as youtube.com/@YourChannel or youtube.com/channel/CHANNEL_ID."
    );
  }

  return "https://www.youtube.com" + path;
}

if ($("checkChannelButton")) {
  $("checkChannelButton").addEventListener("click", () => {
    try {
      checkedChannelUrl = normalizeChannelUrl($("channelLink").value);

      saveStorage(STORAGE.channel, checkedChannelUrl);

      showMessage(
        $("channelResult"),
        "✅ This looks like a valid YouTube channel URL.\n\n" +
        "Channel link: " + checkedChannelUrl +
        "\n\nThis checker verifies the link format only. It does not fetch subscriber counts, views, uploads, or private analytics."
      );

      showButton("openChannelButton", true);
      showButton("copyChannelButton", true);

      updateDashboard();

    } catch (error) {
      checkedChannelUrl = "";

      showMessage($("channelResult"), "⚠️ " + error.message);

      showButton("openChannelButton", false);
      showButton("copyChannelButton", false);
    }
  });
}

if ($("openChannelButton")) {
  $("openChannelButton").addEventListener("click", () => {
    if (checkedChannelUrl) {
      window.open(checkedChannelUrl, "_blank", "noopener,noreferrer");
    }
  });
}

if ($("copyChannelButton")) {
  $("copyChannelButton").addEventListener("click", () => {
    if (checkedChannelUrl) copyText(checkedChannelUrl);
  });
}

/* VIDEO IDEA GENERATOR */

const ideaTemplates = {
  Gaming: [
    "🎮 10 challenges every gamer should try",
    "🔥 Can I complete this game without losing?",
    "🏆 Beginner versus expert gaming challenge",
    "😂 Funniest moments from my gameplay",
    "💡 Tips and tricks every gamer should know"
  ],

  Technology: [
    "💻 5 useful websites you should know",
    "📱 Best free apps for everyday life",
    "🤖 Technology trends explained simply",
    "⚡ Hidden features on your smartphone",
    "🔍 Useful tech tips for beginners"
  ],

  Education: [
    "📚 Learn an important topic in 10 minutes",
    "🧠 5 study mistakes students should avoid",
    "✏️ Easy tricks to understand difficult topics",
    "🎯 My simple study routine",
    "💡 Important questions explained simply"
  ],

  Entertainment: [
    "😂 A funny challenge with friends",
    "🎉 Reacting to interesting moments",
    "🎬 Things that always happen in everyday life",
    "🤣 A fun quiz challenge",
    "🌟 Trying something new for the first time"
  ],

  Vlogs: [
    "📹 A day in my life",
    "🌍 Exploring a new place",
    "☀️ My weekend routine",
    "🎒 Behind the scenes of my day",
    "✨ Trying a new experience"
  ],

  Lifestyle: [
    "🌱 Simple habits for a productive day",
    "☀️ My morning routine",
    "📖 How I organise my day",
    "🎯 My weekly goals",
    "✨ Simple ways to stay organised"
  ],

  Music: [
    "🎵 My favourite songs this month",
    "🎤 Learning a new music skill",
    "🎹 Beginner music practice routine",
    "🎧 Exploring a new music genre",
    "🌟 My music favourites"
  ]
};

let latestIdea = "";

if ($("ideaButton")) {
  $("ideaButton").addEventListener("click", () => {
    const category = $("ideaCategory").value;

    latestIdea = (ideaTemplates[category] || ideaTemplates.Gaming)
      .map((idea, index) => `${index + 1}. ${idea}`)
      .join("\n\n");

    showMessage($("ideaResult"), latestIdea);
    showButton("saveIdeaButton", true);
  });
}

if ($("saveIdeaButton")) {
  $("saveIdeaButton").addEventListener("click", () => {
    saveToLibrary("Video Ideas", latestIdea);
  });
}

/* TITLE GENERATOR */

let latestTitles = "";

if ($("titleButton")) {
  $("titleButton").addEventListener("click", () => {
    const topic = $("titleTopic").value.trim();

    if (!topic) {
      return alert("Please enter a video topic.");
    }

    latestTitles = [
      `🔥 ${topic}: Everything You Need to Know!`,
      `🎯 ${topic} for Beginners — Complete Guide`,
      `😱 I Tried ${topic} and This Happened!`,
      `🚀 7 Tips to Improve at ${topic}`,
      `💡 The Truth About ${topic}`,
      `🏆 How to Get Better at ${topic}`,
      `✨ ${topic}: Tips You Should Know`
    ].join("\n\n");

    showMessage($("titleResult"), latestTitles);
    showButton("copyTitleButton", true);
    showButton("saveTitleButton", true);
  });
}

if ($("copyTitleButton")) {
  $("copyTitleButton").addEventListener("click", () => {
    if (latestTitles) copyText(latestTitles);
  });
}

if ($("saveTitleButton")) {
  $("saveTitleButton").addEventListener("click", () => {
    saveToLibrary("Favourite Titles", latestTitles);
  });
}

/* DESCRIPTION GENERATOR */

let latestDescription = "";

if ($("descriptionButton")) {
  $("descriptionButton").addEventListener("click", () => {
    const topic = $("descriptionTopic").value.trim();

    if (!topic) {
      return alert("Please enter a video topic.");
    }

    const topicTag = topic.replace(/[^a-zA-Z0-9]/g, "");

    latestDescription =
      `🔥 Welcome to this video!\n\n` +
      `Today, we are exploring ${topic}.\n\n` +
      `In this video, you will discover useful information, helpful tips and interesting ideas about ${topic}.\n\n` +
      `🎯 If you enjoy this video:\n` +
      `👍 Like the video\n` +
      `💬 Share your thoughts in the comments\n` +
      `🔔 Subscribe for more content\n\n` +
      `Thanks for watching! ❤️\n\n` +
      `#${topicTag} #YouTube #NewVideo`;

    showMessage($("descriptionResult"), latestDescription);
    showButton("copyDescriptionButton", true);
  });
}

if ($("copyDescriptionButton")) {
  $("copyDescriptionButton").addEventListener("click", () => {
    if (latestDescription) copyText(latestDescription);
  });
}

/* SEO TITLE CHECKER */

if ($("checkTitleButton")) {
  $("checkTitleButton").addEventListener("click", () => {
    const title = $("seoTitle").value.trim();

    if (!title) {
      return alert("Please enter a title.");
    }

    const count = title.length;

    let message =
      `📝 Your title contains ${count} characters.\n\n`;

    message += count <= 60
      ? "✅ This title is concise and within 60 characters."
      : "⚠️ This title is longer than 60 characters. Consider shortening it.";

    message += "\n\nThis is a simple length check, not an official YouTube ranking score.";

    showMessage($("titleCheckResult"), message);
  });
}

/* KEYWORD SUGGESTIONS */

if ($("keywordButton")) {
  $("keywordButton").addEventListener("click", () => {
    const topic = $("seoTopic").value.trim();

    if (!topic) {
      return alert("Please enter a video topic.");
    }

    const words = topic.toLowerCase().split(/\s+/).filter(Boolean);

    const keywords = [
      ...new Set([
        ...words,
        topic + " tutorial",
        topic + " for beginners",
        "how to " + topic,
        "best " + topic + " tips"
      ])
    ];

    showMessage(
      $("keywordResult"),
      "🔑 Suggested keyword ideas:\n\n" +
      keywords.map(word => "• " + word).join("\n") +
      "\n\nThese are suggestions, not live search-volume data."
    );
  });
}

/* HASHTAG GENERATOR */

let latestHashtags = "";

if ($("hashtagButton")) {
  $("hashtagButton").addEventListener("click", () => {
    const topic = $("hashtagTopic").value.trim();
    const category = $("hashtagCategory").value;

    if (!topic) {
      return alert("Please enter a video topic.");
    }

    const cleanTopic = topic
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .split(/\s+/)
      .join("");

    const categoryTags = {
      Gaming: ["Gaming", "Gamer", "Gameplay", "GamingCommunity"],
      Technology: ["Technology", "TechTips", "Tech", "Innovation"],
      Education: ["Education", "Learning", "StudyTips", "Knowledge"],
      Entertainment: ["Entertainment", "Fun", "Challenge"],
      Vlogs: ["Vlog", "DailyVlog", "Lifestyle", "MyDay"],
      Lifestyle: ["Lifestyle", "DailyRoutine", "Motivation", "Productivity"],
      Music: ["Music", "NewMusic", "Musician", "MusicLovers"],
      General: ["YouTube", "NewVideo", "ContentCreator", "Video"]
    };

    const tags = [
      "#" + cleanTopic,
      ...(categoryTags[category] || categoryTags.General).map(tag => "#" + tag),
      "#YouTube",
      "#NewVideo"
    ];

    latestHashtags = [...new Set(tags)].join(" ");

    showMessage($("hashtagResult"), latestHashtags);
    showButton("copyHashtagButton", true);
  });
}

if ($("copyHashtagButton")) {
  $("copyHashtagButton").addEventListener("click", () => {
    if (latestHashtags) copyText(latestHashtags);
  });
}

/* SAVED IDEAS LIBRARY */

function getSavedIdeas() {
  return readStorage(STORAGE.ideas, []);
}

function saveToLibrary(type, content) {
  if (!content || !content.trim()) {
    return alert("Generate something before saving it.");
  }

  const saved = getSavedIdeas();

  saved.unshift({
    id: Date.now() + Math.random(),
    type,
    content,
    date: new Date().toLocaleString()
  });

  saveStorage(STORAGE.ideas, saved);

  renderSavedIdeas();
  updateDashboard();

  alert("Saved to your library! 💾");
}

function renderSavedIdeas() {
  const container = $("savedIdeasList");

  if (!container) return;

  const saved = getSavedIdeas();

  container.replaceChildren();

  if (!saved.length) {
    container.textContent = "No saved ideas yet. Generate and save some ideas!";
    return;
  }

  saved.forEach(item => {
    const card = document.createElement("div");
    card.className = "history-item";

    const heading = document.createElement("h3");
    heading.textContent = "⭐ " + item.type;

    const content = document.createElement("pre");
    content.textContent = item.content;

    const date = document.createElement("small");
    date.textContent = item.date || "";

    const row = document.createElement("div");
    row.className = "button-row";

    const copy = document.createElement("button");
    copy.className = "secondary-button";
    copy.textContent = "📋 Copy";

    copy.addEventListener("click", () => copyText(item.content));

    const remove = document.createElement("button");
    remove.className = "secondary-button";
    remove.textContent = "🗑 Delete";

    remove.addEventListener("click", () => {
      saveStorage(
        STORAGE.ideas,
        getSavedIdeas().filter(entry => entry.id !== item.id)
      );

      renderSavedIdeas();
      updateDashboard();
    });

    row.append(copy, remove);
    card.append(heading, content, date, row);
    container.appendChild(card);
  });
}

if ($("clearSavedIdeasButton")) {
  $("clearSavedIdeasButton").addEventListener("click", () => {
    if (!confirm("Delete all saved ideas and titles?")) return;

    localStorage.removeItem(STORAGE.ideas);

    renderSavedIdeas();
    updateDashboard();
  });
}

/* GROWTH NOTES */

function renderGrowthNotes() {
  const container = $("growthHistory");

  if (!container) return;

  const notes = readStorage(STORAGE.notes, []);

  container.replaceChildren();

  if (!notes.length) {
    container.textContent = "No notes saved yet.";
    return;
  }

  notes.forEach(note => {
    const card = document.createElement("div");
    card.className = "history-item";

    const text = document.createElement("p");
    text.textContent = note.text;

    const date = document.createElement("small");
    date.textContent = note.date;

    const remove = document.createElement("button");
    remove.className = "secondary-button";
    remove.textContent = "🗑 Delete";

    remove.addEventListener("click", () => {
      saveStorage(
        STORAGE.notes,
        readStorage(STORAGE.notes, []).filter(item => item.id !== note.id)
      );

      renderGrowthNotes();
    });

    card.append(text, date, remove);
    container.appendChild(card);
  });
}

if ($("addGrowthNoteButton")) {
  $("addGrowthNoteButton").addEventListener("click", () => {
    const text = $("growthNote").value.trim();

    if (!text) {
      return alert("Please write a note first.");
    }

    const notes = readStorage(STORAGE.notes, []);

    notes.unshift({
      id: Date.now() + Math.random(),
      text,
      date: new Date().toLocaleString()
    });

    saveStorage(STORAGE.notes, notes);

    $("growthNote").value = "";

    renderGrowthNotes();
  });
}

if ($("clearHistoryButton")) {
  $("clearHistoryButton").addEventListener("click", () => {
    if (!confirm("Clear all your growth notes?")) return;

    localStorage.removeItem(STORAGE.notes);
    renderGrowthNotes();
  });
}

/* DASHBOARD */

function updateDashboard() {
  const channel = readStorage(STORAGE.channel, "");

  showMessage(
    $("dashChannelStatus"),
    channel ? "Link added" : "Not added"
  );

  showMessage(
    $("dashSavedCount"),
    getSavedIdeas().length
  );
}

/* INITIALISE WEBSITE */

function initialise() {
  const previousChannel = readStorage(STORAGE.channel, "");

  if (previousChannel && $("channelLink")) {
    $("channelLink").value = previousChannel;

    checkedChannelUrl = previousChannel;

    showMessage(
      $("channelResult"),
      "✅ Previously checked channel link:\n" +
      previousChannel +
      "\n\nThis version checks the link only; it does not retrieve channel statistics."
    );

    showButton("openChannelButton", true);
    showButton("copyChannelButton", true);
  }

  updateDashboard();
  renderSavedIdeas();
  renderGrowthNotes();
}

initialise();

console.log("LYZORA-AI creator toolkit loaded successfully.");
