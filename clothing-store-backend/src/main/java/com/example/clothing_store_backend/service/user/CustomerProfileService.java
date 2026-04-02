package com.example.clothing_store_backend.service.user;

import com.example.clothing_store_backend.dto.request.user.AddressRequest;
import com.example.clothing_store_backend.dto.request.user.ProfileUpdateRequest;
import com.example.clothing_store_backend.dto.response.user.CustomerAdminResponse;
import com.example.clothing_store_backend.entity.user.Address;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.user.AddressRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerProfileService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng!"));
    }

    // ==========================================
    // 1. CUSTOMER LOGIC
    // ==========================================

    @Transactional(readOnly = true)
    public User getMyProfile() {
        return getCurrentUser();
    }

    @Transactional
    public User updateProfile(ProfileUpdateRequest request) {
        User user = getCurrentUser();
        user.setFullName(request.getFullName());
        // Giả sử Entity User của bạn có trường phone, nếu không có thì bỏ dòng dưới đi
        user.setPhone(request.getPhone());
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<Address> getMyAddresses() {
        return addressRepository.findByUserId(getCurrentUser().getId());
    }

    @Transactional
    public Address addAddress(AddressRequest request) {
        User user = getCurrentUser();

        // Nếu set làm mặc định, phải tắt mặc định của các địa chỉ cũ
        if (request.isDefault()) {
            List<Address> oldAddresses = addressRepository.findByUserId(user.getId());
            oldAddresses.forEach(a -> a.setDefault(false));
            addressRepository.saveAll(oldAddresses);
        }

        Address address = Address.builder()
                .user(user)
                .receiverName(request.getReceiverName())
                .phone(request.getPhone())
                .fullAddress(request.getFullAddress())
                .isDefault(request.isDefault())
                .build();
        return addressRepository.save(address);
    }

    @Transactional
    public Address updateAddress(Long addressId, AddressRequest request) {
        User user = getCurrentUser();
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy địa chỉ!"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Bạn không có quyền sửa địa chỉ này!");
        }

        // Nếu set làm mặc định, phải tắt mặc định của các địa chỉ cũ
        if (request.isDefault() && !address.isDefault()) {
            List<Address> oldAddresses = addressRepository.findByUserId(user.getId());
            oldAddresses.forEach(a -> a.setDefault(false));
            addressRepository.saveAll(oldAddresses);
        }

        address.setReceiverName(request.getReceiverName());
        address.setPhone(request.getPhone());
        address.setFullAddress(request.getFullAddress());
        address.setDefault(request.isDefault());

        return addressRepository.save(address);
    }

    @Transactional
    public void deleteAddress(Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy địa chỉ!"));

        if (!address.getUser().getId().equals(getCurrentUser().getId())) {
            throw new RuntimeException("Bạn không có quyền xóa địa chỉ này!");
        }
        addressRepository.delete(address);
    }

    // ==========================================
    // 2. ADMIN LOGIC
    // ==========================================

    @Transactional(readOnly = true)
    public Page<CustomerAdminResponse> filterCustomers(String keyword, Boolean enabled, LocalDateTime startDate, BigDecimal minSpent, Pageable pageable) {
        return userRepository.filterCustomers(keyword, enabled, startDate, minSpent, pageable);
    }

    @Transactional
    public void toggleBlockCustomer(Long customerId) {
        User user = userRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng!"));

        if (user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("Không thể khóa tài khoản Admin!");
        }

        user.setEnabled(!user.isEnabled()); // Đảo ngược trạng thái (Block/Unlock)
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User getCustomerById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng!"));
    }
}