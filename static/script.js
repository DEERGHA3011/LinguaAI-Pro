const themeBtn = document.getElementById("themeBtn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const source = document.getElementById("source");
const target = document.getElementById("target");

const translateBtn = document.getElementById("translateBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const swapBtn = document.getElementById("swapBtn");
const charCount = document.getElementById("charCount");
const toast = document.getElementById("toast");
const voiceBtn = document.getElementById("voiceBtn");
const historyList = document.getElementById("historyList");
// =======================
// Language List
// =======================

const languages = {
    "auto": "🌐 Auto Detect",
    "en": "🇺🇸 English",
    "hi": "🇮🇳 Hindi",
    "fr": "🇫🇷 French",
    "de": "🇩🇪 German",
    "es": "🇪🇸 Spanish",
    "it": "🇮🇹 Italian",
    "ja": "🇯🇵 Japanese",
    "ko": "🇰🇷 Korean",
    "zh-CN": "🇨🇳 Chinese",
    "ru": "🇷🇺 Russian",
    "ar": "🇸🇦 Arabic",
    "pt": "🇵🇹 Portuguese",
    "bn": "🇧🇩 Bengali",
    "ta": "🇮🇳 Tamil",
    "te": "🇮🇳 Telugu",
    "ml": "🇮🇳 Malayalam",
    "gu": "🇮🇳 Gujarati",
    "mr": "🇮🇳 Marathi",
    "pa": "🇮🇳 Punjabi"
};

for (let code in languages) {

    source.innerHTML += `<option value="${code}">${languages[code]}</option>`;

    if (code !== "auto") {
        target.innerHTML += `<option value="${code}">${languages[code]}</option>`;
    }

}

source.value = "auto";
target.value = "hi";
/*new TomSelect("#source", {
create: false,
    sortField: {
        field: "text",
        direction: "asc"
    },
    placeholder: "Search source language..."
});

new TomSelect("#target", {
    create: false,
    sortField: {
        field: "text",
        direction: "asc"
    },
    placeholder: "Search target language..."
});*/



// Translate
translateBtn.addEventListener("click", async() => {

    if (inputText.value.trim() === "") {
        showToast("⚠️ Please enter some text.");
        return;
    }

    translateBtn.innerHTML = "<i class='fa-solid fa-spinner fa-spin'></i> Translating...";

    try {

        const response = await fetch("/translate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                text: inputText.value,
                src: source.value,
                target: target.value
            })

        });

        const data = await response.json();

        if (data.success) {
            outputText.value = data.translated_text;
            const item = document.createElement("li");

            item.innerHTML = `
<b>${inputText.value}</b>
<br>
⬇
<br>
${outputText.value}
`;

            historyList.prepend(item);
            let history = JSON.parse(localStorage.getItem("history")) || [];

            history.unshift({
                input: inputText.value,
                output: outputText.value
            });

            localStorage.setItem("history", JSON.stringify(history));
        } else {
            showToast(data.message);
        }

    } catch (error) {
        showToast("❌ Something went wrong!");
    }

    translateBtn.innerHTML = "<i class='fa-solid fa-language'></i> Translate";

});

// Clear
clearBtn.addEventListener("click", () => {

    inputText.value = "";
    outputText.value = "";

});

// Copy
copyBtn.addEventListener("click", () => {

    navigator.clipboard.writeText(outputText.value);
    showToast("✅ Translation copied!");

});

// Download
downloadBtn.addEventListener("click", () => {

    if (outputText.value === "") return;

    const blob = new Blob([outputText.value], { type: "text/plain" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "translation.txt";

    link.click();

});

// Swap Languages
swapBtn.addEventListener("click", () => {

    let temp = source.value;

    source.value = target.value;

    target.value = temp;

    let tempText = inputText.value;

    inputText.value = outputText.value;

    outputText.value = tempText;

});
themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.innerHTML = "<i class='fa-solid fa-sun'></i>";

    } else {

        themeBtn.innerHTML = "<i class='fa-solid fa-moon'></i>";

    }

});
inputText.addEventListener("input", () => {

    charCount.textContent = inputText.value.length;

});

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}
if ('webkitSpeechRecognition' in window) {

    const recognition = new webkitSpeechRecognition();

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.lang = "en-US";

    voiceBtn.addEventListener("click", () => {

        recognition.start();

        showToast("🎤 Listening...");

    });

    recognition.onresult = function(event) {

        inputText.value = event.results[0][0].transcript;

        charCount.textContent = inputText.value.length;

        showToast("✅ Voice captured!");

    };

} else {

    voiceBtn.disabled = true;

    showToast("Speech Recognition not supported.");

}
window.onload = function() {

    let history = JSON.parse(localStorage.getItem("history")) || [];

    history.forEach(item => {

        const li = document.createElement("li");

        li.innerHTML = `
        <b>${item.input}</b>
        <br>
        ⬇
        <br>
        ${item.output}
        `;

        historyList.appendChild(li);

    });

};
