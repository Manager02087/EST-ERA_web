package uz.estera.model;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

public class SavedMasterId implements Serializable {
    private UUID clientId;
    private UUID masterId;
    public SavedMasterId() {}
    public SavedMasterId(UUID clientId, UUID masterId) { this.clientId = clientId; this.masterId = masterId; }
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SavedMasterId that)) return false;
        return Objects.equals(clientId, that.clientId) && Objects.equals(masterId, that.masterId);
    }
    @Override public int hashCode() { return Objects.hash(clientId, masterId); }
}
