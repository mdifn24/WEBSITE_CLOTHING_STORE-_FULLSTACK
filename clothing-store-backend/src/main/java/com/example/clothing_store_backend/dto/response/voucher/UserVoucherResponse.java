package com.example.clothing_store_backend.dto.response.voucher;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonProperty;
@Data
@Builder
public class UserVoucherResponse {
    private Long id;
    private String customerEmail;
    @JsonProperty("isUsed")
    private boolean isUsed;
    private LocalDateTime usedAt;
}