package com.example.clothing_store_backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    // Định nghĩa thư mục gốc theo yêu cầu của bạn
    private static final String ROOT_FOLDER = "j2ee_thoitrang";

    /**
     * Upload ảnh lên Cloudinary
     * @return Map chứa "url" và "public_id"
     */
    public Map<String, String> uploadImage(MultipartFile file, String subFolder) throws IOException {
        String folderPath = ROOT_FOLDER + "/" + subFolder;

        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "folder", folderPath,
                "resource_type", "auto"
        ));

        // Trả về một Map chứa cả đường dẫn an toàn và ID của file trên Cloudinary
        return Map.of(
                "url", uploadResult.get("secure_url").toString(),
                "publicId", uploadResult.get("public_id").toString()
        );
    }

    public void deleteImage(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi xóa ảnh trên Cloudinary", e);
        }
    }
}