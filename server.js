import express from "express";

const app = express();
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

// Home
app.get("/", (req, res) => {
  res.send("Server running ✅");
});

// Download route
app.post("/download", async (req, res) => {
  try {
    const url = req.body.url;

    if (!url) return res.send("No URL provided");

    const CLIENT_ID = "WU4bVxk5Df0g5JC8ULzW77Ry7OM10Lyj";

    // Step 1: Resolve track
    const resolveRes = await fetch(
      `https://api-v2.soundcloud.com/resolve?url=${encodeURIComponent(url)}&client_id=${CLIENT_ID}`
    );

    const data = await resolveRes.json();

    const transcoding = data?.media?.transcodings?.find(
      t => t.format.protocol === "progressive"
    );

    if (!transcoding) return res.send("No stream found");

    // Step 2: Get stream URL
    const streamRes = await fetch(
      `${transcoding.url}?client_id=${CLIENT_ID}`
    );

    const streamData = await streamRes.json();

    // Clean filename
    const cleanTitle = data.title.replace(/[^\w\s]/gi, "");

    // Step 3: Force download with filename
    const fileRes = await fetch(streamData.url);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${cleanTitle}.mp3"`
    );

    fileRes.body.pipe(res);

  } catch (err) {
    res.send("Error fetching track");
  }
});

app.listen(PORT, () => console.log("Server started"));
