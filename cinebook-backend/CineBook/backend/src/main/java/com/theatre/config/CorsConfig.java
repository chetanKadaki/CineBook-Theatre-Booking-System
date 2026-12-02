package com.theatre.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {
    @Value("${FRONTEND_ORIGIN:}")
    private String frontendOrigin;

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry r) {
                String[] origins = frontendOrigin.isBlank()
                    ? new String[] {"http://localhost:5173", "http://localhost:3000", "https://cine-book-theatre-booking-system.vercel.app"}
                    : new String[] {"http://localhost:5173", "http://localhost:3000", "https://cine-book-theatre-booking-system.vercel.app", frontendOrigin};
                r.addMapping("/api/**")
                 .allowedOrigins(origins)
                 .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
            }
        };
    }
}
