const genres = {
    "Fiction": "fiction",
    "Fantasy": "fantasy",
    "Mystery": "mystery",
    "Romance": "romance",
    "Science Fiction": "science fiction",
    "Horror": "horror",
    "Self Help": "self-help",
    "Biography": "biography"
};

module.exports = async (req, res) => {
    if (req.method !== "GET") {
        return res.status(405).json({
            message: "Method not allowed"
        });
    }

    const { type, query, genre } = req.query;
    const params = new URLSearchParams({
        maxResults: "20",
        printType: "books"
    });

    if (type === "search") {
        if (!query || !query.trim()) {
            return res.status(400).json({
                message: "Enter a Book name or author"
            });
        }

        params.set("q", query.trim());
        params.set("orderBy", "relevance");
    } else if (type === "genre") {
        const selectedGenre = genres[genre];

        if (!selectedGenre) {
            return res.status(400).json({
                message: "Choose a valid genre"
            });
        }

        params.set("q", `subject:${selectedGenre}`);
        params.set("orderBy", "relevance");
    } else if (type === "popular") {
        params.set("q", "subject:fiction");
        params.set("orderBy", "relevance");
    } else {
        return res.status(400).json({
            message: "Invalid Book request"
        });
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/books/v1/volumes?${params}`
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                message: "Could not retrieve books"
            });
        }

        const books = (data.items || []).map(item => {
            const info = item.volumeInfo || {};

            return {
                id: item.id,
                title: info.title || "Unknown title",
                authors: info.authors || ["Unknown author"],
                description: info.description || "No description available",
                rating: info.averageRating || null,
                thumbnail: info.imageLinks?.thumbnail?.replace("http:", "https:") || null,
                previewLink: info.previewLink || null
            };
        });

        return res.status(200).json({
            results: books
        });

    } catch (error) {
        console.error("Google Books request failed:", error);

        return res.status(500).json({
            message: "Unable to fetch books"
        });
    }
};