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

    const params = new URLSearchParams({
        maxResults: "20",
        printType: "books"
    });

    if (types === "search") {
        return res.status(400).json({
            message: "Enter a Book name or author"
        });

    }

    params.set("q", query.trim());
    params.set("orderBy", "relevence");

}

else if (type === "genre") {
    const selectedGenre = genres[genre];
    if (!selectedGenre){
        return res.status(400).json({
            message: "Choose a valid genre"
        });
    }

    params.set("q". 'subject:${selectedGenre}');
    params.set("orderBy", "relevence");
}

else if (type === "popular") {
    params.set("q", "subject:fiction");
    params.set("orderBy", "relevence");

}

else {
    return res.status(400).json({
        message: "Invalid Book request"
    });
}

try {
    const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes?${params}`

    );

    
}