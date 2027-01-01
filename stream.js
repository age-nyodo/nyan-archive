import nyanStreams from "./streams/nyan.js";
import aboutStreams from "./streams/about/index.js";

let currentType = "nyan";
let selectedTags = [];

const tabs = document.querySelectorAll(".stream-tab");
const searchInput = document.getElementById("stream-search");
const personSelect = document.getElementById("stream-person");
const personWrap = document.getElementById("stream-person-wrap");
const tagContainer = document.getElementById("stream-tags");
const sortButtons = document.querySelectorAll(".sort-button");
const clearTagsButton = document.getElementById("clear-tags");
const streamList = document.getElementById("stream-list");
const resultTitle = document.getElementById("stream-result-title");
const streamCount = document.getElementById("stream-count");

let currentSort = "newest";

// 現在の配信データ
function getCurrentStreams() {
  return currentType === "nyan"
    ? nyanStreams
    : aboutStreams;
}

// 配信者の選択肢
function createPersonOptions() {
  const people = [
    ...new Set(
      aboutStreams
        .map(stream => stream.speaker)
        .filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b, "ja"));

  personSelect.innerHTML =
    '<option value="">すべての配信者</option>';

  people.forEach(person => {
    const option = document.createElement("option");
    option.value = person;
    option.textContent = person;
    personSelect.appendChild(option);
  });
}

// タグ一覧
function createTagButtons(streams) {
  const tags = [
    ...new Set(
      streams.flatMap(stream => stream.tags || [])
    )
  ].sort((a, b) => a.localeCompare(b, "ja"));

  tagContainer.innerHTML = "";

  if (tags.length === 0) {
    const empty = document.createElement("span");
    empty.className = "tag-empty";
    empty.textContent = "タグはまだありません";
    tagContainer.appendChild(empty);
    return;
  }

  tags.forEach(tag => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "stream-tag";
    button.textContent = tag;

    if (selectedTags.includes(tag)) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => {
      if (selectedTags.includes(tag)) {
        selectedTags = selectedTags.filter(
          item => item !== tag
        );
      } else {
        selectedTags.push(tag);
      }

      renderStreams();
    });

    tagContainer.appendChild(button);
  });
}

// 日付表示
function formatDate(date) {
  if (!date) return "";

  return date.replaceAll("-", ".");
}

// 配信カード
function createStreamCard(stream) {
  const card = document.createElement("article");
  card.className = "stream-card";

  const top = document.createElement("div");
  top.className = "stream-card-top";

  const date = document.createElement("span");
  date.className = "stream-date";
  date.textContent = formatDate(stream.date);

  const platform = document.createElement("span");
  platform.className = "stream-platform";
  platform.textContent = stream.platform || "";

  top.append(date, platform);

  const title = document.createElement("h2");
  title.className = "stream-card-title";
  title.textContent = stream.title || "無題";

  const speaker = document.createElement("div");
  speaker.className = "stream-speaker";

  const speakerLabel = document.createElement("span");
  speakerLabel.textContent = "STREAMER";

  const speakerName = document.createElement("strong");
  speakerName.textContent =
    currentType === "nyan"
      ? "Nyan"
      : stream.speaker || "不明";

  speaker.append(speakerLabel, speakerName);

  const tags = document.createElement("div");
  tags.className = "stream-card-tags";

  (stream.tags || []).forEach(tag => {
    const tagButton = document.createElement("button");

    tagButton.type = "button";
    tagButton.className = "stream-card-tag";
    tagButton.textContent = tag;

    tagButton.addEventListener("click", () => {
      if (!selectedTags.includes(tag)) {
        selectedTags.push(tag);
      }

      renderStreams();
    });

    tags.appendChild(tagButton);
  });

  card.append(top, title, speaker, tags);

  if (stream.url) {
    const link = document.createElement("a");
    link.className = "stream-open";
    link.href = stream.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "WATCH STREAM ↗";

    card.appendChild(link);
  }

  return card;
}

// 配信記録の表示
function renderStreams() {
  const keyword = searchInput.value.trim().toLowerCase();
  const person = personSelect.value;

  let streams = [...getCurrentStreams()];

  // キーワード検索
  if (keyword) {
    streams = streams.filter(stream => {
      const searchable = [
        stream.date,
        stream.title,
        stream.speaker,
        stream.platform,
        ...(stream.tags || [])
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(keyword);
    });
  }

  // 配信者検索
  if (currentType === "about" && person) {
    streams = streams.filter(
      stream => stream.speaker === person
    );
  }

  // タグ検索
  if (selectedTags.length > 0) {
    streams = streams.filter(stream =>
      selectedTags.every(tag =>
        (stream.tags || []).includes(tag)
      )
    );
  }

  // 並び替え
  streams.sort((a, b) => {
    const comparison = (a.date || "").localeCompare(
      b.date || ""
    );

    return currentSort === "newest"
      ? -comparison
      : comparison;
  });

  // タグを更新
  createTagButtons(getCurrentStreams());

  // 件数を更新
  streamCount.textContent = `${streams.length} RECORDS`;

  // 一覧タイトル
  resultTitle.textContent =
    currentType === "nyan"
      ? "NYAN STREAM"
      : "ABOUT NYAN";

  // 一覧を更新
  streamList.innerHTML = "";

  if (streams.length === 0) {
    const empty = document.createElement("div");
    empty.className = "stream-empty";

    const mark = document.createElement("span");
    mark.className = "stream-empty-mark";
    mark.textContent = "NO RECORDS";

    const message = document.createElement("p");
    message.textContent =
      "該当する配信記録はありません。";

    empty.append(mark, message);
    streamList.appendChild(empty);
    return;
  }

  streams.forEach(stream => {
    streamList.appendChild(createStreamCard(stream));
  });
}

// タブ切り替え
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    currentType = tab.dataset.type;
    selectedTags = [];

    tabs.forEach(item => {
      item.classList.toggle("active", item === tab);
    });

    personSelect.value = "";
    personWrap.style.display =
      currentType === "about" ? "block" : "none";

    renderStreams();
  });
});

// キーワード検索
searchInput.addEventListener("input", renderStreams);

// 配信者検索
personSelect.addEventListener("change", renderStreams);

// 並び替え
sortButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentSort = button.dataset.sort;

    sortButtons.forEach(item => {
      item.classList.toggle(
        "active",
        item === button
      );
    });

    renderStreams();
  });
});

// タグ選択解除
clearTagsButton.addEventListener("click", () => {
  selectedTags = [];
  renderStreams();
});

// 初期設定
createPersonOptions();

personWrap.style.display = "none";

renderStreams();
