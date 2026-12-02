package uz.estera.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.MasterProfile;
import uz.estera.model.User;
import uz.estera.repository.MasterProfileRepository;
import uz.estera.repository.UserRepository;
import uz.estera.security.JwtService;
import uz.estera.security.UserRole;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final UserRepository users;
    private final MasterProfileRepository masters;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, MasterProfileRepository masters, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.masters = masters;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public record RegisterReq(String phone, String fullName, String password, String role, String preferredLang) {}
    public record LoginReq(String phone, String password) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterReq req) {
        if (users.existsByPhone(req.phone())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone already registered"));
        }
        User u = new User();
        u.setPhone(req.phone());
        u.setFullName(req.fullName());
        u.setPasswordHash(encoder.encode(req.password()));
        UserRole assigned = "MASTER".equalsIgnoreCase(req.role()) ? UserRole.MASTER : UserRole.CLIENT;
        u.setRole(assigned);
        u.setPreferredLang(req.preferredLang() != null ? req.preferredLang() : "uz");
        users.save(u);

        if (assigned == UserRole.MASTER) {
            MasterProfile mp = new MasterProfile();
            mp.setUserId(u.getId());
            masters.save(mp);
        }

        String token = jwt.generateToken(u.getId(), u.getPhone(), u.getRole());
        return ResponseEntity.ok(Map.of(
                "token", token, "userId", u.getId(), "fullName", u.getFullName(),
                "role", u.getRole().name(), "lang", u.getPreferredLang()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginReq req) {
        return users.findByPhone(req.phone())
                .filter(User::isActive)
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .map(u -> ResponseEntity.ok(Map.of(
                        "token", jwt.generateToken(u.getId(), u.getPhone(), u.getRole()),
                        "userId", u.getId(),
                        "fullName", u.getFullName(),
                        "role", u.getRole().name(),
                        "lang", u.getPreferredLang(),
                        "walletUzs", u.getWalletUzs()
                )))
                .orElseGet(() -> ResponseEntity.status(401).body(Map.of("error", "Invalid credentials or inactive account")));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        return users.findById(uid)
                .map(u -> ResponseEntity.ok(Map.of(
                        "userId", u.getId(),
                        "phone", u.getPhone(),
                        "fullName", u.getFullName(),
                        "role", u.getRole().name(),
                        "lang", u.getPreferredLang(),
                        "walletUzs", u.getWalletUzs(),
                        "bankAccountMasked", u.getBankAccountMasked() != null ? u.getBankAccountMasked() : ""
                )))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
