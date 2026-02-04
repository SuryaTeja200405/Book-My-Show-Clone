export interface Movie {
  id: number;
  title: string;
  poster: string;
  rating: number;
  votes: string;
  genres: string[];
  language: string;
  releaseDate: string;
  duration: string;
  isFeatured?: boolean;
  backdrop?: string;
  description?: string;
}

export const featuredMovies: Movie[] = [
  {
    id: 1,
    title: "Pushpa 2: The Rule",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop",
    rating: 9.2,
    votes: "1.2M",
    genres: ["Action", "Drama", "Thriller"],
    language: "Telugu",
    releaseDate: "Dec 5, 2024",
    duration: "2h 45m",
    isFeatured: true,
    description: "Pushpa Raj continues his journey as a smuggler, facing new challenges and enemies.",
  },
  {
    id: 2,
    title: "Devara: Part 1",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500&h=750&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=1080&fit=crop",
    rating: 8.8,
    votes: "890K",
    genres: ["Action", "Adventure"],
    language: "Telugu",
    releaseDate: "Sep 27, 2024",
    duration: "2h 58m",
    isFeatured: true,
    description: "A tale of power, revenge, and redemption set against the backdrop of the sea.",
  },
  {
    id: 3,
    title: "Stree 2",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=500&h=750&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1920&h=1080&fit=crop",
    rating: 8.5,
    votes: "1.5M",
    genres: ["Horror", "Comedy"],
    language: "Hindi",
    releaseDate: "Aug 15, 2024",
    duration: "2h 30m",
    isFeatured: true,
    description: "The haunting continues in this horror-comedy sequel.",
  },
];

export const movies: Movie[] = [
  {
    id: 4,
    title: "Khel Khel Mein",
    poster: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=500&h=750&fit=crop",
    rating: 7.8,
    votes: "320K",
    genres: ["Comedy", "Drama"],
    language: "Hindi",
    releaseDate: "Aug 15, 2024",
    duration: "2h 15m",
  },
  {
    id: 5,
    title: "Vedaa",
    poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=500&h=750&fit=crop",
    rating: 7.2,
    votes: "180K",
    genres: ["Action", "Drama"],
    language: "Hindi",
    releaseDate: "Aug 15, 2024",
    duration: "2h 20m",
  },
  {
    id: 6,
    title: "Kalki 2898 AD",
    poster: "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=500&h=750&fit=crop",
    rating: 8.9,
    votes: "2.1M",
    genres: ["Sci-Fi", "Action", "Fantasy"],
    language: "Telugu",
    releaseDate: "Jun 27, 2024",
    duration: "3h 1m",
  },
  {
    id: 7,
    title: "Bad Newz",
    poster: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=500&h=750&fit=crop",
    rating: 6.5,
    votes: "95K",
    genres: ["Comedy", "Romance"],
    language: "Hindi",
    releaseDate: "Jul 19, 2024",
    duration: "2h 22m",
  },
  {
    id: 8,
    title: "Auron Mein Kahan Dum Tha",
    poster: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=500&h=750&fit=crop",
    rating: 7.1,
    votes: "120K",
    genres: ["Romance", "Drama"],
    language: "Hindi",
    releaseDate: "Aug 2, 2024",
    duration: "2h 35m",
  },
  {
    id: 9,
    title: "Deadpool & Wolverine",
    poster: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=500&h=750&fit=crop",
    rating: 9.0,
    votes: "3.2M",
    genres: ["Action", "Comedy", "Superhero"],
    language: "English",
    releaseDate: "Jul 26, 2024",
    duration: "2h 8m",
  },
  {
    id: 10,
    title: "Singham Again",
    poster: "https://images.unsplash.com/photo-1559583109-3e7968136c99?w=500&h=750&fit=crop",
    rating: 8.3,
    votes: "750K",
    genres: ["Action", "Thriller"],
    language: "Hindi",
    releaseDate: "Nov 1, 2024",
    duration: "2h 45m",
  },
  {
    id: 11,
    title: "Bhool Bhulaiyaa 3",
    poster: "https://images.unsplash.com/photo-1606567595334-d39972c85dfd?w=500&h=750&fit=crop",
    rating: 8.1,
    votes: "680K",
    genres: ["Horror", "Comedy"],
    language: "Hindi",
    releaseDate: "Nov 1, 2024",
    duration: "2h 38m",
  },
  {
    id: 12,
    title: "The Sabarmati Report",
    poster: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=500&h=750&fit=crop",
    rating: 7.5,
    votes: "210K",
    genres: ["Drama", "Thriller"],
    language: "Hindi",
    releaseDate: "Nov 15, 2024",
    duration: "2h 12m",
  },
];

export const genres = [
  "All",
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Fantasy",
];
