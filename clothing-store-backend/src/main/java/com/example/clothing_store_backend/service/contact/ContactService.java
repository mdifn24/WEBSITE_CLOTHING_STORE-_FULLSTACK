package com.example.clothing_store_backend.service.contact;

import com.example.clothing_store_backend.dto.request.contact.ContactReplyRequest;
import com.example.clothing_store_backend.dto.request.contact.ContactRequest;
import com.example.clothing_store_backend.dto.response.NotificationResponse;
import com.example.clothing_store_backend.entity.contact.Contact;
import com.example.clothing_store_backend.entity.contact.ContactImage;
import com.example.clothing_store_backend.enums.ContactStatus;
import com.example.clothing_store_backend.repository.contact.ContactRepository;
import com.example.clothing_store_backend.service.CloudinaryService;
import com.example.clothing_store_backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final CloudinaryService cloudinaryService;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;

    // 1. DÀNH CHO KHÁCH HÀNG: Gửi phản hồi
    @Transactional
    public Contact submitContact(ContactRequest request) {
        Contact contact = Contact.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .message(request.getMessage())
                .status(ContactStatus.PENDING)
                .build();

        // Xử lý upload ảnh (tối đa 2 file)
        List<ContactImage> images = new ArrayList<>();
        if (request.getImageFiles() != null && !request.getImageFiles().isEmpty()) {
            if (request.getImageFiles().size() > 2) {
                throw new RuntimeException("Chỉ được đính kèm tối đa 2 ảnh!");
            }
            for (org.springframework.web.multipart.MultipartFile file : request.getImageFiles()) {
                try {
                    // Đã sửa lỗi: Truyền 2 tham số và lấy URL từ Map
                    Map<String, String> uploadResult = cloudinaryService.uploadImage(file, "contacts");
                    String url = uploadResult.get("url");

                    images.add(ContactImage.builder().contact(contact).imageUrl(url).build());
                } catch (java.io.IOException e) {
                    throw new RuntimeException("Lỗi trong quá trình tải ảnh lên Cloudinary", e);
                }
            }
        }
        contact.setImages(images);

        messagingTemplate.convertAndSend("/topic/admin/notifications",
                NotificationResponse.builder()
                        .type("CONTACT")
                        .title("Liên hệ mới!")
                        .message("Bạn có tin nhắn liên hệ mới từ " + contact.getFullName())
                        .link("/admin/contacts")
                        .build()
        );
        return contactRepository.save(contact);
    }

    // 2. DÀNH CHO ADMIN: Lấy danh sách phản hồi có bộ lọc
    @Transactional(readOnly = true)
    public Page<Contact> getContactsForAdmin(ContactStatus status, LocalDateTime startDate, LocalDateTime endDate, String keyword, Pageable pageable) {
        String safeKeyword = (keyword == null) ? "" : keyword.trim();
        return contactRepository.filterContacts(status, startDate, endDate, safeKeyword, pageable);
    }

    @Transactional(readOnly = true)
    public Contact getContactById(Long id) {
        return contactRepository.findById(id).orElseThrow(() -> new RuntimeException("Không tìm thấy phản hồi!"));
    }

    // 3. DÀNH CHO ADMIN: Trả lời khách hàng
    @Transactional
    public void replyContact(Long contactId, ContactReplyRequest request) {
        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phản hồi này!"));

        if (contact.getStatus() == ContactStatus.REPLIED) {
            throw new RuntimeException("Phản hồi này đã được trả lời trước đó!");
        }

        // Cập nhật thông tin trả lời
        contact.setReplyMessage(request.getReplyMessage());
        contact.setStatus(ContactStatus.REPLIED);
        contact.setRepliedAt(LocalDateTime.now());
        contactRepository.save(contact);

        // Gửi email cho khách hàng
        emailService.sendContactReplyEmail(contact.getEmail(), contact.getFullName(), request.getReplyMessage());
    }
}