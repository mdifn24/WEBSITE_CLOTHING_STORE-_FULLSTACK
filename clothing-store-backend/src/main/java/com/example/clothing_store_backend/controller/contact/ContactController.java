package com.example.clothing_store_backend.controller.contact;

import com.example.clothing_store_backend.dto.request.contact.ContactRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.service.contact.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<String>> submitContact(@Valid @ModelAttribute ContactRequest request) {
        contactService.submitContact(request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Cảm ơn bạn! Chúng tôi sẽ phản hồi trong vòng 24h qua email.", null));
    }
}