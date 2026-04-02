package com.example.clothing_store_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Async // Gửi email chạy ngầm, không làm block luồng chính của API
    public void sendVerificationEmail(String toEmail, String token) {
        String subject = "Clothing Store - Xin vui lòng xác thực tài khoản";
        // Nếu API verify này trả về JSON thì khách hàng sẽ thấy cục JSON trên trình duyệt.
        // Bạn có thể giữ nguyên nếu muốn, vì nó dùng GET và không bị lỗi 405.
        String verificationUrl = "http://localhost:8080/api/auth/verify-email?token=" + token;
        String message = "Chào bạn,\n\nVui lòng click vào đường link bên dưới để xác thực tài khoản của bạn:\n"
                + verificationUrl + "\n\nCảm ơn bạn!";

        SimpleMailMessage email = new SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);

        mailSender.send(email);
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String token) {
        String subject = "Clothing Store - Yêu cầu đặt lại mật khẩu";

        // ==========================================
        // ĐÃ FIX LỖI Ở ĐÂY: Trỏ URL về Frontend React
        // ==========================================
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;

        String message = "Chào bạn,\n\nBạn đã yêu cầu đặt lại mật khẩu. Vui lòng click vào link dưới đây để đổi mật khẩu mới:\n\n"
                + "Link: " + resetUrl + "\n\n"
                + "(Hoặc bạn có thể copy mã Token này để tự nhập: " + token + ")\n\n"
                + "Nếu bạn không yêu cầu, vui lòng bỏ qua email này.";

        SimpleMailMessage email = new SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);

        mailSender.send(email);
    }

    @Async
    public void sendOrderConfirmationEmail(String toEmail, String orderCode, BigDecimal totalAmount) {
        String subject = "Clothing Store - Xác nhận đơn đặt hàng #" + orderCode;
        String message = "Chào bạn,\n\n"
                + "Cảm ơn bạn đã mua sắm tại cửa hàng chúng tôi!\n"
                + "Mã đơn hàng của bạn là: " + orderCode + "\n"
                + "Tổng thanh toán: " + totalAmount + " VNĐ\n\n"
                + "Đơn hàng đang ở trạng thái CHỜ XÁC NHẬN.\n"
                + "Chúng tôi sẽ sớm liên hệ để giao hàng cho bạn.\n\n"
                + "Trân trọng,\nĐội ngũ Clothing Store.";

        SimpleMailMessage email = new SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);

        mailSender.send(email);
    }

    @Async
    public void sendContactReplyEmail(String toEmail, String customerName, String replyMessage) {
        String subject = "Phản hồi từ bộ phận CSKH - Clothing Store";
        String message = "Chào " + customerName + ",\n\n"
                + "Cảm ơn bạn đã liên hệ với chúng tôi. Dưới đây là phản hồi cho yêu cầu của bạn:\n\n"
                + "--------------------------------------------------\n"
                + replyMessage + "\n"
                + "--------------------------------------------------\n\n"
                + "Nếu cần hỗ trợ thêm, vui lòng phản hồi trực tiếp qua email này.\n\n"
                + "Trân trọng,\nĐội ngũ Clothing Store.";

        org.springframework.mail.SimpleMailMessage email = new org.springframework.mail.SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);

        mailSender.send(email);
    }

}