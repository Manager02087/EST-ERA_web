package uz.estera.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.Order;
import uz.estera.model.User;
import uz.estera.model.WalletTransaction;
import uz.estera.repository.OrderRepository;
import uz.estera.repository.UserRepository;
import uz.estera.repository.WalletTransactionRepository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wallet")
public class WalletController {
    private final UserRepository users;
    private final WalletTransactionRepository txRepo;
    private final OrderRepository orders;

    public WalletController(UserRepository users, WalletTransactionRepository txRepo, OrderRepository orders) {
        this.users = users;
        this.txRepo = txRepo;
        this.orders = orders;
    }

    @GetMapping("/me")
    public Map<String, Object> myWallet(Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        User u = users.findById(uid).orElseThrow();
        List<Order> masterOrders = orders.findByMasterIdOrderByCreatedAtDesc(uid);
        long escrowPending = masterOrders.stream()
                .filter(o -> !"COMPLETED".equals(o.getStatus()) && !"REFUNDED".equals(o.getStatus()) && !"CANCELLED".equals(o.getStatus()))
                .mapToLong(Order::getMasterPayoutUzs).sum();
        long totalEarned = masterOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()))
                .mapToLong(Order::getMasterPayoutUzs).sum();

        return Map.of(
                "walletUzs", u.getWalletUzs(),
                "bankAccountMasked", u.getBankAccountMasked() != null ? u.getBankAccountMasked() : "",
                "escrowPendingUzs", escrowPending,
                "totalEarnedUzs", totalEarned,
                "transactions", txRepo.findByUserIdOrderByCreatedAtDesc(uid)
        );
    }

    public record AmountReq(long amountUzs, String provider, String note) {}

    @PostMapping("/top-up")
    public ResponseEntity<?> topUp(@RequestBody AmountReq req, Authentication auth) {
        if (req.amountUzs() <= 0) return ResponseEntity.badRequest().body(Map.of("error", "Amount must be positive"));
        UUID uid = UUID.fromString(auth.getName());
        User u = users.findById(uid).orElseThrow();
        u.setWalletUzs(u.getWalletUzs() + req.amountUzs());
        users.save(u);

        WalletTransaction tx = new WalletTransaction();
        tx.setUserId(uid);
        tx.setTxType("TOP_UP");
        tx.setAmountUzs(req.amountUzs());
        tx.setProvider(req.provider() != null ? req.provider() : "CLICK");
        tx.setNote(req.note() != null ? req.note() : "Wallet top-up (TEST)");
        txRepo.save(tx);
        return ResponseEntity.ok(Map.of("walletUzs", u.getWalletUzs(), "transaction", tx));
    }

    @PostMapping("/withdraw")
    @PreAuthorize("hasRole('MASTER')")
    public ResponseEntity<?> withdraw(@RequestBody AmountReq req, Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        User u = users.findById(uid).orElseThrow();
        if (req.amountUzs() <= 0 || req.amountUzs() > u.getWalletUzs()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient balance"));
        }
        u.setWalletUzs(u.getWalletUzs() - req.amountUzs());
        users.save(u);

        WalletTransaction tx = new WalletTransaction();
        tx.setUserId(uid);
        tx.setTxType("PAYOUT_WITHDRAW");
        tx.setAmountUzs(-req.amountUzs());
        tx.setProvider("BANK_CARD");
        tx.setNote(u.getBankAccountMasked() != null ? "Payout to " + u.getBankAccountMasked() : "Master payout");
        txRepo.save(tx);
        return ResponseEntity.ok(Map.of("walletUzs", u.getWalletUzs(), "transaction", tx));
    }

    @PutMapping("/bank-account")
    @PreAuthorize("hasRole('MASTER')")
    public Map<String, Object> updateBankAccount(@RequestBody Map<String, String> body, Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        User u = users.findById(uid).orElseThrow();
        u.setBankAccountMasked(body.getOrDefault("bankAccountMasked", ""));
        users.save(u);
        return Map.of("bankAccountMasked", u.getBankAccountMasked());
    }
}
