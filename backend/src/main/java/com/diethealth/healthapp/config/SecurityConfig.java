package com.diethealth.healthapp.config;

import com.diethealth.healthapp.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.mapping.SimpleAuthorityMapper;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;//to check tokens on every request

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }//Encrypts user passwords with BCrypt

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }//Spring Security can handle login checks


    @Bean
    public SimpleAuthorityMapper authorityMapper() {
        SimpleAuthorityMapper mapper = new SimpleAuthorityMapper();
        mapper.setConvertToUpperCase(true);
        mapper.setPrefix("ROLE_");
        return mapper;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173")); // replace with frontend URL
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .httpBasic(b -> b.disable())
                .formLogin(f -> f.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints
                        .requestMatchers("/api/auth/**", "/api/ping").permitAll()

                        // Medical Records endpoints
                        .requestMatchers(HttpMethod.GET, "/api/medical-records").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET, "/api/medical-records/nutritionist/my").hasRole("NUTRITIONIST")
                        .requestMatchers(HttpMethod.GET, "/api/medical-records/my-patients").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.POST, "/api/medical-records").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/medical-records/**").hasAnyRole("DOCTOR", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/medical-records/**").hasAnyRole("DOCTOR", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/medical-records/all").hasRole("ADMIN")

                        // User Management endpoints
                        .requestMatchers(HttpMethod.GET, "/api/users/doctors").hasAnyRole("PATIENT", "ADMIN", "DOCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/users/nutritionists").hasAnyRole("PATIENT", "ADMIN", "DOCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/users").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("ADMIN")

                        // Patient Profile endpoints
                        .requestMatchers("/api/patient/me/**").hasRole("PATIENT")

                        // Appointments endpoints
                        .requestMatchers(HttpMethod.PUT, "/api/appointments/*/status").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/appointments/*/cancel").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET, "/api/appointments/doctor/**").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/appointments/*/complete").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/appointments/*/cancel-by-doctor").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/appointments/*/notes").hasRole("DOCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/appointments").hasAnyRole("PATIENT","ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/appointments").hasRole("PATIENT")

                        // Diet Plans endpoints
                        .requestMatchers(HttpMethod.GET, "/api/diet-plans").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.POST, "/api/diet-plans").hasRole("NUTRITIONIST")
                        .requestMatchers(HttpMethod.PUT, "/api/diet-plans/**").hasAnyRole("NUTRITIONIST", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/diet-plans/**").hasAnyRole("NUTRITIONIST", "ADMIN")

                        // Questionnaire endpoints
                        .requestMatchers(HttpMethod.POST, "/api/questionnaire").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET,  "/api/questionnaire/me").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.PUT,  "/api/questionnaire/me").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET,  "/api/questionnaire/*").hasAnyRole("DOCTOR", "NUTRITIONIST", "ADMIN")

                        // Progress Tracking endpoints
                        .requestMatchers(HttpMethod.POST, "/api/progress").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET, "/api/progress").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.PUT, "/api/progress/**").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.DELETE, "/api/progress/**").hasRole("PATIENT")
                        .requestMatchers(HttpMethod.GET, "/api/progress/*").hasAnyRole("DOCTOR", "NUTRITIONIST", "ADMIN")

                        // Registrations endpoints
                        .requestMatchers(HttpMethod.POST, "/api/registrations").hasAnyRole("DOCTOR", "NUTRITIONIST")
                        .requestMatchers(HttpMethod.GET,  "/api/registrations/me").hasAnyRole("DOCTOR", "NUTRITIONIST")
                        .requestMatchers(HttpMethod.GET,  "/api/registrations").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,  "/api/registrations/*/approve").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,  "/api/registrations/*/reject").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/registrations/*").hasRole("ADMIN")

                        // Notifications endpoints
                        .requestMatchers(HttpMethod.POST, "/api/notifications").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET,  "/api/notifications").authenticated()
                        .requestMatchers(HttpMethod.PUT,  "/api/notifications/*/read").authenticated()
                        .requestMatchers(HttpMethod.GET,  "/api/notifications/all").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE,"/api/notifications/*").hasRole("ADMIN")

                        // everything else → must be authenticated
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
