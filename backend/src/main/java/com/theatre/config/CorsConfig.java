package com.theatre.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Lets the plain HTML frontend opened from VS Code Live Server (port 5500) call this API. */
@Configuration
public class CorsConfig {
    @Value("${FRONTEND_ORIGIN:http://localhost:5500}")
    private String frontendOrigin;

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry r) {
                r.addMapping("/api/**")
                 .allowedOrigins(
                         "http://localhost:5500",
                         "http://127.0.0.1:5500",
                         frontendOrigin,
                         "https://cine-book-theatre-booking-system-adzqeqz7j-cgk5.vercel.app")
                 .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                 .allowedHeaders("*");
            }
        };
    }
}
