import nyanStreams from "./streams/nyan.js";
import aboutStreams from "./streams/about/index.js";

// 現在選択中のタブ
let currentType = "nyan";

// 選択中のタグ
let selectedTags = [];

// HTML要素
const tabs = document.querySelectorAll(".stream-tab");
const searchInput = document.getElementById("stream-search");
const personSelect = document.getElementById("stream-person");
const sortSelect = document.getElementById("stream-sort");
const tagContainer = document.getElementById("stream-tags");
const streamList = document.getElementById("stream-list");

// 日付を表示用に整える
function formatDate(date) {
  if (!date) return "";

  return date.replaceAll("-", ".");
}

// 現在のタブに応じた配信データ
function getCurrentStreams() {
  return currentType === "nyan"
    ? nyanStreams
    : aboutStreams;
}

// 配信者の選択肢を作る
function createPersonOptions() {
  const people = [
    ...new Set(
      aboutStreams
        .map(stream => stream.speaker)
        .filter(Boolean)
    )
  ];

  personSelect.innerHTML =
    '<option value="">すべての配信者</option>';

  people.forEach(person => {
    const option = document.createElement("option");
    option.value = person;
    option.textContent = person;
    personSelect.appendChild(option);
  });
}

// タグ一覧を作る
function createTagButtons(streams) {
  const tags = [
    ...new Set(
      streams.flatMap(stream => stream.tags || [])
    )
  ].sort((a, b) => a.localeCompare(b, "ja"));

  tagContainer.innerHTML = "";

  tags.forEach(tag => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "stream-tag";
    button.textContent = tag;

    if (selectedTags.includes(tag)) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      if (selectedTags.includes(tag)) {
        selectedTags = selectedTags.filter(
          selected => selected !== tag
        );
      } else {
        selectedTags.push(tag);
      }

      renderStreams();
    });

    tagContainer.appendChild(button);
  });
}

// 配信記録を表示する
function renderStreams() {
  const keyword = searchInput.value
    .trim()
    .toLowerCase();

  const person = personSelect.value;
  const sort = sortSelect.value;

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

  // 配信者で絞り込み
  if (currentType === "about" && person) {
    streams = streams.filter(
      stream => stream.speaker === person
    );
  }

  // タグで絞り込み（選択したタグをすべて含む）
  if (selectedTags.length > 0) {
    streams = streams.filter(stream =>
      selectedTags.every(tag =>
        (stream.tags || []).includes(tag)
      )
    );
  }

  // 日付順に並び替え
  streams.sort((a, b) => {
    const comparison = (a.date || "").localeCompare(
      b.date || ""
    );

    return sort === "newest"
      ? -comparison
      : comparison;
  });

  // 表示を更新
  streamList.innerHTML = "";

  if (streams.length === 0) {
    const empty = document.createElement("p");
    empty.className = "stream-empty";
    empty.textContent = "該当する配信記録はありません。";
    streamList.appendChild(empty);
    return;
  }

  streams.forEach(stream => {
    const card = document.createElement("article");
    card.className = "stream-card";

    const date = document.createElement("p");
    date.className = "stream-date";
    date.textContent = formatDate(stream.date);

    const title = document.createElement("h2");
    title.className = "stream-title";
    title.textContent = stream.title || "無題";

    const speaker = document.createElement("p");
    speaker.className = "stream-speaker";
    speaker.textContent =
      currentType === "about"
        ? stream.speaker || ""
        : "Nyan";

    const platform = document.createElement("span");
    platform.className = "stream-platform";
    platform.textContent = stream.platform || "";

    const info = document.createElement("div");
    info.className = "stream-info";
    info.append(speaker, platform);

    const tags = document.createElement("div");
    tags.className = "stream-card-tags";

    (stream.tags || []).forEach(tag => {
      const tagLabel = document.createElement("span");
      tagLabel.className = "stream-card-tag";
      tagLabel.textContent = tag;
      tags.appendChild(tagLabel);
    });

    card.append(date, title, info, tags);

    if (stream.url) {
      const link = document.createElement("a");
      link.className = "stream-link";
      link.href = stream.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "配信を見る";
      card.appendChild(link);
    }

    streamList.appendChild(card);
  });
}

// タブを切り替える
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    currentType = tab.dataset.type;
    selectedTags = [];

    tabs.forEach(item => {
      item.classList.toggle("active", item === tab);
    });

    personSelect.value = "";
    personSelect.style.display =
      currentType === "about" ? "" : "none";

    renderStreams();
  });
});

// 検索・並び替え
searchInput.addEventListener("input", renderStreams);
personSelect.addEventListener("change", renderStreams);
sortSelect.addEventListener("change", renderStreams);

// 初期表示
createPersonOptions();

personSelect.style.display = "none";

renderStreams();
