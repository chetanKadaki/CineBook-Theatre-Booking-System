package com.theatre.config;

import com.theatre.entity.Movie;
import com.theatre.repository.MovieRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

/** Seeds 20 default movies into the Movies table on first start (only when the table is empty). */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final String[][] MOVIES = {
        {"Interstellar", "Sci-Fi", "English", "169", "250"},
        {"Inception", "Sci-Fi", "English", "148", "230"},
        {"The Dark Knight", "Action", "English", "152", "220"},
        {"Oppenheimer", "Drama", "English", "180", "280"},
        {"Dune: Part Two", "Sci-Fi", "English", "166", "300"},
        {"Avatar: The Way of Water", "Adventure", "English", "192", "320"},
        {"Jawan", "Action", "Hindi", "169", "240"},
        {"Pathaan", "Action", "Hindi", "146", "230"},
        {"3 Idiots", "Comedy", "Hindi", "170", "180"},
        {"Dangal", "Drama", "Hindi", "161", "190"},
        {"RRR", "Action", "Telugu", "182", "260"},
        {"Baahubali 2: The Conclusion", "Epic", "Telugu", "167", "250"},
        {"Pushpa: The Rise", "Action", "Telugu", "179", "240"},
        {"Kalki 2898 AD", "Sci-Fi", "Telugu", "181", "300"},
        {"KGF: Chapter 2", "Action", "Kannada", "168", "260"},
        {"Kantara", "Thriller", "Kannada", "148", "220"},
        {"Vikram", "Action", "Tamil", "174", "240"},
        {"Jailer", "Action", "Tamil", "168", "250"},
        {"Leo", "Thriller", "Tamil", "164", "240"},
        {"Ponniyin Selvan: I", "Historical", "Tamil", "167", "230"}
    };

    private static final String[][] COLORS = {
        {"#7257E8", "#2B1E6B"}, {"#E45D6B", "#5B1B3A"}, {"#20B486", "#0E3B3A"}, {"#F4A340", "#6B3410"},
        {"#5266D5", "#16225E"}, {"#B65FCF", "#3E1655"}, {"#3AA7C9", "#12394D"}, {"#D9534F", "#4A1414"},
        {"#8E9BEA", "#262B6E"}, {"#4CAF7A", "#173D2A"}
    };

    private final MovieRepository repository;

    public DataInitializer(MovieRepository repository) { this.repository = repository; }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;
        for (int i = 0; i < MOVIES.length; i++) {
            String[] m = MOVIES[i];
            String[] c = COLORS[i % COLORS.length];
            repository.save(new Movie(m[0], m[1], m[2], Integer.parseInt(m[3]), new BigDecimal(m[4]), c[0], c[1]));
        }
    }
}
