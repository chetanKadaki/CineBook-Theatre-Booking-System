
package com.theatre.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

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
                         // Local development
                         "http://localhost:5500",
                         "http://127.0.0.1:5500",

                         // Environment variable
                         frontendOrigin,

                         // Main Vercel production domain
                         "https://cine-book-theatre-booking-system.vercel.app",

                         // Vercel deployment domains
                         "https://cine-book-theatre-booking-system-2x67sjvnb-cgk5.vercel.app",
                         "https://cine-book-theatre-booking-system-adzqeqz7j-cgk5.vercel.app",
                         "https://cine-book-theatre-booking-system-c9hzsdp-kcgk5.vercel.app"
                 )

                 .allowedMethods(
                         "GET",
                         "POST",
                         "PUT",
                         "PATCH",
                         "DELETE",
                         "OPTIONS"
                 )

                 .allowedHeaders("*")

                 .allowCredentials(true)

                 .maxAge(3600);
            }
        };
    }
}
