package uz.estera.model;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

public class SavedServiceId implements Serializable {
    private UUID clientId;
    private Integer serviceId;
    public SavedServiceId() {}
    public SavedServiceId(UUID clientId, Integer serviceId) { this.clientId = clientId; this.serviceId = serviceId; }
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SavedServiceId that)) return false;
        return Objects.equals(clientId, that.clientId) && Objects.equals(serviceId, that.serviceId);
    }
    @Override public int hashCode() { return Objects.hash(clientId, serviceId); }
}
