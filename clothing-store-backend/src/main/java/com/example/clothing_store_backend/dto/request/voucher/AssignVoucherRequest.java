package com.example.clothing_store_backend.dto.request.voucher;
import lombok.Data;
import java.util.List;

@Data
public class AssignVoucherRequest {
    private boolean sendToAll; // true = gửi tất cả, false = gửi theo list ID
    private List<Long> userIds;
}