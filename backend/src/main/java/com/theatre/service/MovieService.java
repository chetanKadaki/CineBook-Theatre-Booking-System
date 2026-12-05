package com.theatre.service;

import com.theatre.entity.Movie;
import com.theatre.exception.ResourceNotFoundException;
import com.theatre.repository.MovieRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MovieService {
    private final MovieRepository repository;

    public MovieService(MovieRepository repository) { this.repository = repository; }

    public List<Movie> getAll() { return repository.findAll(); }

    public Movie getById(Integer id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Movie not found with id " + id));
    }
}
