const LEADERBOARD =
  "https://sr6gmlhmpdcibrmylpvph34i5a0ulzur.lambda-url.us-east-1.on.aws/api/leaderboards";

export default {
  //Serves the site, always over https
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.hostname !== "localhost") {
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },

  //Looks at the leaderboard so the free database doesn't pause
  async scheduled() {
    const response = await fetch(LEADERBOARD);
    if (!response.ok) {
      throw new Error("Leaderboard answered " + response.status);
    }
  }
};
