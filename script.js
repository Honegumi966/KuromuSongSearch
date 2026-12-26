// ==========================
// STEP 23-3
// 削除済み配信の管理
// ==========================

// 削除済み配信IDの保存先
const DELETED_STREAMS_KEY = "kuromu_deleted_streams_v1";

// 削除済み配信ID
let deletedStreamIds = [];

// 保存済みの削除IDを読み込む
try {

    const savedData =
        localStorage.getItem(DELETED_STREAMS_KEY);

    if (savedData !== null) {

        const parsed = JSON.parse(savedData);

        if (Array.isArray(parsed)) {

            deletedStreamIds = parsed.filter(function (id) {
                return typeof id === "string";
            });

        }

    }

} catch (error) {

    console.error("削除済み配信の読み込みエラー", error);

}

// 削除済み配信IDを保存
function saveDeletedStreamIds() {

    try {

        localStorage.setItem(
            DELETED_STREAMS_KEY,
            JSON.stringify(deletedStreamIds)
        );

        return true;

    } catch (error) {

        console.error("削除済み配信の保存エラー", error);
        return false;

    }

}



// 配信データを管理する配列
let streams = [
    {
        title: "〖 収益化＆メンシ解禁 〗めでたな日だし、うたうか。の巻〖 ぶいすぽっ！ / 夜乃くろむ 〗",
        videoId: "C1m_m9WRMfs",
        date: "2023/12/13",

        setlist: `
34:04 チューリップ(アカペラ)
37:40 気まぐれロマンティック
50:02 星間飛行
58:33 空色デイズ(アカペラ)くろむさんver
1:04:48 空色デイズ(アカペラ) くろむちゃんver
1:07:43 All I want for Christmas is you(アカペラ)
1:14:38 夢をかなえてドラえもん(アカペラ)
1:21:32 God knows
`
    }
];

// ==========================
// 配信情報の保存・読み込み
// ==========================

const STREAMS_KEY = "kuromu_streams_v1";

// 配信情報の移行完了を記録するキー
const STREAM_MIGRATION_KEY = "kuromu_stream_migration_v1";

// 保存済み配信情報
let savedStreams = [];

try {

    const savedData = localStorage.getItem(STREAMS_KEY);

    if (savedData !== null) {

        const parsed = JSON.parse(savedData);

        if (Array.isArray(parsed)) {
            savedStreams = parsed;
        }

    }

} catch (error) {

    console.error("配信情報の読み込みエラー", error);

}



// 保存済みの配信情報を優先してstreamsへ反映
savedStreams.forEach(function (savedStream) {

    // 同じ動画IDの配信を探す
    const existingStream = streams.find(function (stream) {
        return stream.videoId === savedStream.videoId;
    });

    if (existingStream) {

        // 保存済みの配信タイトルを優先
        if (savedStream.title) {
            existingStream.title = savedStream.title;
        }

        // 保存済みの配信日を優先
        if (savedStream.date) {
            existingStream.date = savedStream.date;
        }

        // セットリストは既存のものを維持
        if (!existingStream.setlist && savedStream.setlist) {
            existingStream.setlist = savedStream.setlist;
        }

    } else {

        // 新しい配信なら追加
        streams.push(savedStream);

    }

});



// 時刻を秒数に変換する関数
function timeToSeconds(timeString) {

    const parts = timeString.split(":").map(Number);

    if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    }

    if (parts.length === 3) {
        return parts[0] * 3600
             + parts[1] * 60
             + parts[2];
    }

    return 0;
}

// セットリストを解析する関数
function parseSetlist(text, streamTitle, videoId) {

    const lines = text.split("\n");
    const songs = [];

    lines.forEach(function (line) {

        const match = line.trim().match(
            /^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/
        );

        if (match) {

            songs.push({
                title: match[2],
                stream: streamTitle,
                videoId: videoId,
                time: timeToSeconds(match[1])
            });

        }

    });

    return songs;
}

// 動画IDから正式な配信タイトルを取得
function getStreamTitle(videoId) {

    const stream = streams.find(function (item) {
        return item.videoId === videoId;
    });

    if (stream) {
        return stream.title;
    }

    return "配信タイトル未登録";
}

// 動画IDから配信日を取得
function getStreamDate(videoId) {

    const stream = streams.find(function (item) {
        return item.videoId === videoId;
    });

    if (stream && stream.date) {
        return stream.date;
    }

    return "未登録";
}

// UTCの日時を日本時間の日付に変換
function formatJapanDate(utcDateString) {

    if (!utcDateString) {
        return "";
    }

    const date = new Date(utcDateString);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);

}

// ==========================
// 配信日の保存機能
// ==========================

// 配信日専用の保存キー
const STREAM_DATE_KEY = "kuromu_stream_dates_v1";

// 保存済みの配信日
let savedStreamDates = {};

// localStorageから読み込む
try {

    const savedData = localStorage.getItem(STREAM_DATE_KEY);

    if (savedData !== null) {

        const parsed = JSON.parse(savedData);

        if (
            parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
        ) {
            savedStreamDates = parsed;
        }

    }

} catch (error) {

    console.error("配信日の読み込みエラー", error);

}

// 保存済みの配信日をstreamsへ反映
streams.forEach(function (stream) {

    const savedDate = savedStreamDates[stream.videoId];

    if (typeof savedDate === "string" && savedDate !== "") {
        stream.date = savedDate;
    }

});



// 配信日を保存する関数
function saveStreamDates() {

    try {

        localStorage.setItem(
            STREAM_DATE_KEY,
            JSON.stringify(savedStreamDates)
        );

        return true;

    } catch (error) {

        console.error("配信日の保存エラー", error);
        return false;

    }

}

// UTC日時を日本時間の日付に変換する
function formatJSTDate(utcDate) {

    const date = new Date(utcDate);

    if (Number.isNaN(date.getTime())) {
        return "未登録";
    }

    return new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);

}

// UTC日時を日本時間の日付に変換する
function formatJSTDate(utcDate) {

    const date = new Date(utcDate);

    if (Number.isNaN(date.getTime())) {
        return "未登録";
    }

    return new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);

}

// 削除済みの配信を除外
streams = streams.filter(function (stream) {

    return !deletedStreamIds.includes(stream.videoId);

});

// すべての配信から曲データを作成
let songs = streams.flatMap(function (stream) {

    return parseSetlist(
        stream.setlist,
        stream.title,
        stream.videoId
    );

});

// 保存データの識別名
const STORAGE_KEY = "kuromu_registered_songs_v1";

// ブラウザーから保存済みデータを取得
let savedSongs = [];

try {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData !== null) {

        const parsedData = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {
            savedSongs = parsedData;
        }

    }

} catch (error) {

    console.error("保存データの読み込みに失敗しました", error);

}

// 保存済みの曲を検索データに追加
// 重複していない保存データだけを残す
const uniqueSavedSongs = [];

savedSongs.forEach(function (song) {

        // 削除済み配信の曲は読み込まない
    if (deletedStreamIds.includes(song.videoId)) {
        return;
    }

    // 基本データに同じ曲が存在するか確認
    const existsInSongs = songs.some(function (saved) {

        return saved.videoId === song.videoId &&
               saved.title.trim() === song.title.trim();

    });

    // 保存済みデータ同士の重複も確認
    const existsInSaved = uniqueSavedSongs.some(function (saved) {

        return saved.videoId === song.videoId &&
               saved.title.trim() === song.title.trim();

    });

    // 重複していなければ追加
    if (!existsInSongs && !existsInSaved) {

        uniqueSavedSongs.push(song);

        songs.push(song);

    }

});

// 重複を除いたデータに更新
savedSongs = uniqueSavedSongs;

// 公開用サイトでは登録曲を自動保存しない



// ブックマークの保存先
const BOOKMARK_KEY = "kuromu_bookmarks_v1";

// 保存済みブックマーク
let bookmarks = [];

try {
    const data = localStorage.getItem(BOOKMARK_KEY);

    if (data !== null) {
        const parsed = JSON.parse(data);

        if (Array.isArray(parsed)) {
            bookmarks = parsed.filter(
                item => typeof item === "string"
            );
        }
    }

} catch (error) {
    console.error("ブックマークの読み込みエラー", error);
}

// 曲を識別するためのID
function getSongKey(song) {
    return JSON.stringify([
        song.videoId,
        song.title.trim()
    ]);
}

// ブックマーク済みか確認
function isBookmarked(song) {
    return bookmarks.includes(getSongKey(song));
}

// ブックマークの追加・削除
function toggleBookmark(song) {

    const key = getSongKey(song);

    const newBookmarks = isBookmarked(song)
        ? bookmarks.filter(item => item !== key)
        : [...bookmarks, key];

    try {
        localStorage.setItem(
            BOOKMARK_KEY,
            JSON.stringify(newBookmarks)
        );

        bookmarks = newBookmarks;

        return true;

    } catch (error) {
        console.error("ブックマーク保存エラー", error);
        alert("ブックマークの保存に失敗しました。");
        return false;
    }
}

// アクセス数の保存先
const RANKING_KEY = "kuromu_ranking_v1";

// 保存済みアクセス数
let accessCounts = {};

// 保存データを読み込む
try {

    const savedData = localStorage.getItem(RANKING_KEY);

    if (savedData !== null) {

        const parsed = JSON.parse(savedData);

        if (
            parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
        ) {
            accessCounts = parsed;
        }

    }

} catch (error) {

    console.error("ランキングデータの読み込みエラー", error);

}

// 曲ごとのアクセス数を確認
function getAccessCount(song) {

    const key = getSongKey(song);

    const count = accessCounts[key];

    return Number.isSafeInteger(count) && count >= 0
        ? count
        : 0;
}

// アクセス数を追加する
function addAccessCount(song) {

    const key = getSongKey(song);

    const nextCounts = {
        ...accessCounts,
        [key]: getAccessCount(song) + 1
    };

    try {

        localStorage.setItem(
            RANKING_KEY,
            JSON.stringify(nextCounts)
        );

        accessCounts = nextCounts;

        displayRanking();

    } catch (error) {

        console.error("アクセス数の保存エラー", error);

    }

}

// 検索ボタンを取得
const searchButton = document.getElementById("searchButton");

// 検索用に文字を統一する
function normalizeText(text) {

    return String(text)
        .normalize("NFKC")
        .toLowerCase()
        .trim();

}

// 曲名と補足情報を分ける
function parseSongTitle(title) {

    // 元の曲名を保持
    const originalTitle = title.trim();

    // 解析結果
    const result = {
        title: originalTitle,
        style: "",
        note: ""
    };

    // 「アカペラ」という表記を探す
    const match = originalTitle.match(
        /^(.*?)\s*[（(]アカペラ[）)]\s*(.*)$/
    );

    if (match && match[1].trim()) {

        // 正式な曲名
        result.title = match[1].trim();

        // 歌唱形式
        result.style = "アカペラ";

        // 補足情報
        result.note = match[2].trim();

    }

    return result;

}

// 検索結果を曲名ごとにまとめて表示する
function searchSongs() {

    // 検索文字を取得
    const keyword = normalizeText(
        document.getElementById("searchInput").value
    );

    // 選択された並び替え方法
const sortType =
    document.getElementById("sortSelect").value;

// 検索件数の表示場所
const searchCount =
    document.getElementById("searchCount");


    const results =
        document.getElementById("searchResults");

    results.replaceChildren();

    // 曲を検索
    const filteredSongs = songs.filter(function (song) {

        const songInfo = parseSongTitle(song.title);

        return normalizeText(song.title).includes(keyword) ||
               normalizeText(songInfo.title).includes(keyword);

    });

    // 検索結果がない場合
    if (filteredSongs.length === 0) {

    searchCount.textContent =
        "検索結果：0曲・0件の歌唱記録";

    // 案内メッセージ
    const message = document.createElement("div");

    message.className = "noResults";

    const title = document.createElement("h3");

    title.textContent =
        "該当する曲が見つかりませんでした";

    const description = document.createElement("p");

    description.textContent =
        "曲名の一部だけで検索するか、" +
        "別の表記で試してください。";

    message.appendChild(title);
    message.appendChild(description);

    results.appendChild(message);

    return;
}

    // 曲名ごとにグループ化
    const songGroups = new Map();

    filteredSongs.forEach(function (song) {

        const songInfo = parseSongTitle(song.title);

        const groupKey = normalizeText(songInfo.title);

        if (!songGroups.has(groupKey)) {

            songGroups.set(groupKey, {
                title: songInfo.title,
                records: []
            });

        }

        songGroups.get(groupKey).records.push(song);

    });

    // グループを配列に変換
const sortedGroups = Array.from(songGroups.values());

// 検索件数を表示
searchCount.textContent =
    "検索結果：" +
    sortedGroups.length +
    "曲・" +
    filteredSongs.length +
    "件の歌唱記録";

// グループごとのアクセス数を計算
sortedGroups.forEach(function (group) {

    group.totalAccess = group.records.reduce(
        function (total, song) {

            return total + getAccessCount(song);

        },
        0
    );

});

// 選択された方法で並び替え
sortedGroups.sort(function (a, b) {

    // 歌唱記録数順
    if (sortType === "count") {

        return b.records.length - a.records.length ||
               a.title.localeCompare(b.title, "ja");

    }

    // 人気順
    if (sortType === "popular") {

        return b.totalAccess - a.totalAccess ||
               a.title.localeCompare(b.title, "ja");

    }

    // 曲名順
    return a.title.localeCompare(b.title, "ja");

});

// 並び替えたグループを表示
sortedGroups.forEach(function (group) {

        const details =
            document.createElement("details");

        details.className = "songGroup";

        const summary =
            document.createElement("summary");

        summary.textContent =
            group.title +
            "（" + group.records.length + "件の歌唱記録）";

        details.appendChild(summary);

        // 歌唱開始時刻が早い順に並べる
const sortedRecords = [...group.records].sort(function (a, b) {

    return a.time - b.time;

});

// 個別の歌唱記録を表示
sortedRecords.forEach(function (song) {

            const songInfo = parseSongTitle(song.title);

            const item = document.createElement("div");

            item.className = "songRecord";

            // YouTubeリンク
            const link = document.createElement("a");

            link.href =
                `https://www.youtube.com/watch?v=${song.videoId}&t=${song.time}s`;

            link.textContent = "▶ この歌唱を再生";

            link.className = "playButton";

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            // アクセス数を記録
            link.addEventListener("click", function () {

                addAccessCount(song);

            });

            item.appendChild(link);

            // 配信タイトル
            const streamInfo = document.createElement("div");

            streamInfo.textContent =
    "配信：" + getStreamTitle(song.videoId);

            item.appendChild(streamInfo);

            // 配信日を表示
const dateInfo = document.createElement("div");

dateInfo.className = "streamDate";

dateInfo.textContent =
    "配信日：" + getStreamDate(song.videoId);

item.appendChild(dateInfo);

            // 開始時刻
            const hours = Math.floor(song.time / 3600);

            const minutes =
                Math.floor((song.time % 3600) / 60);

            const seconds = song.time % 60;

            const formattedTime =
                String(hours).padStart(2, "0") + ":" +
                String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0");

            const timeInfo =
                document.createElement("div");

            timeInfo.textContent =
                "開始時刻：" + formattedTime;

            item.appendChild(timeInfo);

            // アクセス数を表示
const accessInfo = document.createElement("div");

accessInfo.className = "accessInfo";

accessInfo.textContent =
    "▶ アクセス数：" + getAccessCount(song) + "回";

item.appendChild(accessInfo);

            // ブックマークボタン
            const bookmarkButton =
                document.createElement("button");

            bookmarkButton.className = "bookmarkButton";

            function updateBookmarkButton() {

                const saved = isBookmarked(song);

                bookmarkButton.textContent =
                    saved ? "♥ 登録済み" : "♡ ブックマーク";

                bookmarkButton.setAttribute(
                    "aria-pressed",
                    String(saved)
                );

            }

            updateBookmarkButton();

            bookmarkButton.addEventListener(
                "click",
                function () {

                    if (toggleBookmark(song)) {

                        updateBookmarkButton();

                        displayBookmarks();

                    }

                }
            );

            item.appendChild(bookmarkButton);

            details.appendChild(item);

        });

        results.appendChild(details);

    });

}


// 検索ボタンをクリックしたとき
searchButton.addEventListener("click", searchSongs);






// ブックマーク一覧を表示する
function displayBookmarks() {

    const results = document
        .getElementById("bookmarkResults");

    results.replaceChildren();

    const bookmarkedSongs = songs.filter(function (song) {
        return isBookmarked(song);
    });

    if (bookmarkedSongs.length === 0) {

        results.textContent =
            "ブックマークはまだありません。";

        return;
    }

    bookmarkedSongs.forEach(function (song) {

        const item = document.createElement("div");

        item.className = "bookmarkItem";

        // YouTubeリンク
        const link = document.createElement("a");

        link.href =
            `https://www.youtube.com/watch?v=${song.videoId}&t=${song.time}s`;

        link.textContent = song.title;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        // ブックマークのリンクをクリックしたとき
link.addEventListener("click", function () {

    addAccessCount(song);

});

        item.appendChild(link);

        // 配信情報
        const info = document.createElement("p");

        info.textContent =
    "配信：" + getStreamTitle(song.videoId);

        item.appendChild(info);

        const dateInfo = document.createElement("p");

dateInfo.textContent =
    "配信日：" + getStreamDate(song.videoId);

item.appendChild(dateInfo);

        // ブックマーク解除
        const removeButton = document.createElement("button");

        removeButton.textContent = "ブックマーク解除";

        removeButton.addEventListener("click", function () {

            if (toggleBookmark(song)) {
                displayBookmarks();
                searchSongs();
            }

        });

        item.appendChild(removeButton);

        results.appendChild(item);

    });

}

// 最初にブックマークを表示
displayBookmarks();

// 人気ランキングを表示
function displayRanking() {

    const results =
        document.getElementById("rankingResults");

    results.replaceChildren();

    // 曲名ごとにアクセス数を集計
    const rankingMap = new Map();

    // 曲名ごとにアクセス数を集計
songs.forEach(function (song) {

    // 元の曲名から補足情報を分離
    const songInfo = parseSongTitle(song.title);

    // 集計用の曲名
    const title = songInfo.title;

    // 表記の違いを統一した集計キー
    const rankingKey = normalizeText(title);

    // 個別の歌唱記録のアクセス数
    const count = getAccessCount(song);

    // まだ登録されていない曲なら追加
    if (!rankingMap.has(rankingKey)) {

        rankingMap.set(rankingKey, {
            title: title,
            count: 0
        });

    }

    // 同じ曲のアクセス数を合算
    rankingMap.get(rankingKey).count += count;

});


    // 集計データを配列に変換
    const ranking = Array.from(rankingMap.values());

    // アクセス数の多い順に並べる
    ranking.sort(function (a, b) {

        return b.count - a.count ||
               a.title.localeCompare(b.title, "ja");

    });

    // 上位10曲を表示
    const topSongs = ranking.slice(0, 10);

    if (topSongs.length === 0) {

        results.textContent =
            "ランキング対象の曲がありません。";

        return;

    }

    topSongs.forEach(function (song, index) {

        const item = document.createElement("div");

        item.className = "rankingItem";

        // 順位
        const rank = document.createElement("span");

        rank.className = "rankingPosition";

        rank.textContent = (index + 1) + "位";

        // 曲名
        const title = document.createElement("span");

        title.className = "rankingTitle";

        title.textContent = song.title;

        // アクセス数
        const count = document.createElement("span");

        count.className = "rankingCount";

        count.textContent = song.count + "回";

        item.appendChild(rank);
        item.appendChild(title);
        item.appendChild(count);

        results.appendChild(item);

    });

}

// ページを開いたときにランキングを表示
displayRanking();

// ==========================
// タブ切り替え機能
// ==========================

// タブボタンをすべて取得
const tabButtons =
    document.querySelectorAll(".tabButton");

// タブの内容をすべて取得
const tabContents =
    document.querySelectorAll(".tabContent");


// タブボタンをクリックしたとき
tabButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // 表示するタブのID
        const targetTab = button.dataset.tab;

        // すべてのボタンを非選択状態にする
        tabButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });

        // すべてのタブを非表示にする
        tabContents.forEach(function (content) {

            content.classList.remove("active");

        });

        // クリックしたボタンを選択状態にする
        button.classList.add("active");

        // 対象のタブを表示する
        const selectedTab =
            document.getElementById(targetTab);

        if (selectedTab) {
            selectedTab.classList.add("active");
        }

    });

});

// 並び替え方法を変更したとき
const sortSelect =
    document.getElementById("sortSelect");

sortSelect.addEventListener("change", function () {

    searchSongs();

});

// ==========================
// STEP 20-2
// 検索操作の改善
// ==========================

// 検索欄を取得
const searchInput =
    document.getElementById("searchInput");

// Enterキーで検索
searchInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.isComposing) {

        searchSongs();

    }

});

// 入力中に検索結果を更新
let searchTimer;

searchInput.addEventListener("input", function () {

    // 前回の予約を取り消す
    clearTimeout(searchTimer);

    // 300ミリ秒後に検索
    searchTimer = setTimeout(function () {

        searchSongs();

    }, 300);

});





// ==========================
// STEP 27 公開用データの読み込み
// ==========================

// 公開用データ
let publicData = null;


// 公開用JSONを読み込む
async function loadPublicData() {

    try {

        const response = await fetch("./public-data.json");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        // データ形式の確認
        if (
            !data ||
            data.version !== 1 ||
            !Array.isArray(data.streams) ||
            !Array.isArray(data.registeredSongs) ||
            !data.streamDates ||
            typeof data.streamDates !== "object" ||
            !Array.isArray(data.deletedStreamIds)
        ) {
            throw new Error("公開用データの形式が正しくありません。");
        }

        publicData = data;

        // 公開用データから検索対象の曲を生成
const publicStreams = data.streams.filter(function (stream) {

    return !data.deletedStreamIds.includes(stream.videoId);

});

// 配信のセットリストから曲を生成
const publicSetlistSongs = publicStreams.flatMap(function (stream) {

    return parseSetlist(
        stream.setlist || "",
        stream.title,
        stream.videoId
    );

});

// 手動登録された曲を取得
const publicRegisteredSongs = data.registeredSongs.filter(function (song) {

    return !data.deletedStreamIds.includes(song.videoId);

});

// 重複を除いて統合
const publicSongs = [];

[...publicSetlistSongs, ...publicRegisteredSongs].forEach(function (song) {

    const exists = publicSongs.some(function (saved) {

        return saved.videoId === song.videoId &&
               saved.title.trim() === song.title.trim();

    });

    if (!exists) {
        publicSongs.push(song);
    }

});

console.log("公開用の検索対象曲数:", publicSongs.length);

// 公開用の配信情報を作成
const publicStreamData = publicStreams.map(function (stream) {

    return {
        ...stream,
        date: data.streamDates[stream.videoId] || stream.date || ""
    };

});

// 公開用の配信情報を反映
streams = publicStreamData;

// 公開用データを検索対象に反映
songs = publicSongs;

// 検索結果を更新
searchSongs();

// ブックマークを更新
displayBookmarks();

// ランキングを更新
displayRanking();

console.log("公開用データを検索機能に反映しました。");

        console.log("公開用データを読み込みました。");
        console.log("配信数:", data.streams.length);
        console.log("登録曲数:", data.registeredSongs.length);

        return true;

    } catch (error) {

        console.error("公開用データの読み込みエラー", error);

        return false;

    }

}

loadPublicData();