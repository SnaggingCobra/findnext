
const moods = {
    "Mind bending": [878, 9648],
    "Feel good": [35, 10751, 10749],
    "Adrenaline": [28, 53],
    "Emotional": [18, 10749],
    "Something scary": [27, 53]
};

module.exports = async (req, res) => {
    if (req.method !== "GET") {
        return res.status(405).json({
            message: "Method not allowed"
        });
    }

    const apiKey = process.env.TMBD_API_KEY;

    if (!apiKey) {
        return res.status(500).json({
            message: "TMBD API key is missing"
        });
    }

    const { type, query, mood} = req.query;

    let endpoint;
    const params = new URLSearchParams({
        language: "en-US"
    });

    if (type === "trending") {
        endpoint = "/trending/movies/week";

    }
    else if (type === "search") {
        if (!query || !query.trim()) {
            return res.status(400).json({
                message: "Please enter a movie title"
            });
        }

        endpoint = "/search/movie";
        params.set("query", query.trim());

    }
    else if (type === "mood") {
        const genres = moods[mood];

        if (!genres) {
            return res.status(400).json({
                message: "Invalid mood"
            });
        }

        endpoint = "/discover/movie";
        params.set("with_geners", genres.join(","));
        params.set("sort_by", "poopularity.desc");

    }
    else {
        return res.status(400).json({
            message: "Invalid movie"
        });

    }

    params.set("api_key", apiKey);

      try {
        const response = await fetch(
            `https://api.themoviedb.org/3${endpoint}?${params}`
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                message: "TMDB could not complete the request."
            });
        }

        return res.status(200).json(data);


}
catch (error) {
    console.error("TMBD request fail");

    return res.status(500).json({
        message: "Unable to fetch movie"
    });
}
};
