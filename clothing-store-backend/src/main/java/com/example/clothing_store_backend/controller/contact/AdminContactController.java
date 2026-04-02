package com.example.clothing_store_backend.controller.contact;

import com.example.clothing_store_backend.dto.request.contact.ContactReplyRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.entity.contact.Contact;
import com.example.clothing_store_backend.enums.ContactStatus;
import com.example.clothing_store_backend.service.contact.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/admin/contacts")
@RequiredArgsConstructor
public class AdminContactController {

    private final ContactService contactService;

    // API get all contacts
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<Contact>>> getAllContacts(
            @RequestParam(required = false) ContactStatus status,
            @RequestParam(required = false) String keyword, // Bổ sung keyword
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", contactService.getContactsForAdmin(status, startDate, endDate, keyword, pageable)));
    }

    // THÊM MỚI: API Lấy chi tiết
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Contact>> getContactById(@PathVariable Long id) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", contactService.getContactById(id)));
    }

    // API reply contact
    @PostMapping("/{id}/reply")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> replyContact(
            @PathVariable Long id,
            @Valid @RequestBody ContactReplyRequest request) {

        contactService.replyContact(id, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã gửi email phản hồi thành công!", null));
    }
}