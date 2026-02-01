const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({ log: false });

const upload = document.getElementById("upload");
const fileInfo = document.getElementById("fileInfo");
const startBtn = document.getElementById("start");
const bar = document.getElementById("bar");
const status = document.getElementById("status");
const quality = document.getElementById("quality");
const download = document.getElementById("download");

upload.addEventListener("change", () => {
  const file = upload.files[0];
  if (!file) return;

  const sizeMB = (file.size / 1024 / 1024).toFixed(2);
  fileInfo.textContent = `📁 ${file.name} — ${sizeMB} MB`;

  if (sizeMB > 120) {
    alert("⚠️ الفيديو كبير وقد يستغرق وقت طويل حسب جهازك");
  }
});

startBtn.addEventListener("click", async () => {
  if (!upload.files[0]) {
    alert("من فضلك ارفع فيديو أولاً");
    return;
  }

  startBtn.disabled = true;
  bar.style.width = "10%";
  status.textContent = "⏳ جاري تحميل المحرك...";

  if (!ffmpeg.isLoaded()) {
    await ffmpeg.load();
  }

  bar.style.width = "30%";
  status.textContent = "⚙️ جاري معالجة الفيديو...";

  ffmpeg.FS("writeFile", "input.mp4", await fetchFile(upload.files[0]));

  await ffmpeg.run(
    "-i", "input.mp4",
    "-vf", `scale=${quality.value}:flags=lanczos,unsharp=5:5:1.0`,
    "output.mp4"
  );

  bar.style.width = "85%";
  status.textContent = "📦 تجهيز الملف...";

  const data = ffmpeg.FS("readFile", "output.mp4");
  const videoURL = URL.createObjectURL(
    new Blob([data.buffer], { type: "video/mp4" })
  );

  download.href = videoURL;
  download.download = "enhanced-video.mp4";
  download.textContent = "⬇️ تحميل الفيديو المحسّن";

  bar.style.width = "100%";
  status.textContent = "✅ تم تحسين الفيديو بنجاح";

  startBtn.disabled = false;
});