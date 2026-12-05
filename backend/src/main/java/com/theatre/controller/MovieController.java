package com.theatre.controller;

import com.theatre.entity.Movie;
import com.theatre.service.MovieService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {
    private final MovieService service;

    public MovieController(MovieService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<Movie>> getAll() { return ResponseEntity.ok(service.getAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<Movie> getById(@PathVariable Integer id) { return ResponseEntity.ok(service.getById(id)); }
}
