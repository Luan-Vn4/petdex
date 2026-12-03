package com.petdex.backend.auth.service;

import com.petdex.backend.auth.dto.AuthResponse;
import com.petdex.backend.auth.dto.LoginRequest;
import com.petdex.backend.auth.dto.MeResponse;
import com.petdex.backend.auth.dto.RegisterRequest;
import com.petdex.backend.auth.entity.User;
import com.petdex.backend.auth.repository.UserRepository;
import com.petdex.backend.auth.security.JwtService;
import com.petdex.backend.exception.ApiException;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "email_in_use", "Este e-mail já está cadastrado.");
        }
        User user = userRepository.save(new User(request.name().trim(), email,
                passwordEncoder.encode(request.password())));
        return createAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED,
                        "invalid_credentials", "E-mail ou senha inválidos."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED,
                    "invalid_credentials", "E-mail ou senha inválidos.");
        }
        return createAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public MeResponse getMe(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "user_not_found", "Usuário não encontrado."));
        return new MeResponse(user.getId(), user.getName(), user.getEmail());
    }

    private AuthResponse createAuthResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user.getId(), user.getEmail()),
                "Bearer", jwtService.getExpirationMs() / 1000,
                new AuthResponse.UserResponse(user.getId(), user.getName(), user.getEmail()));
    }
}
