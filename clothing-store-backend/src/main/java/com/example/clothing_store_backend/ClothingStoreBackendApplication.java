package com.example.clothing_store_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ClothingStoreBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(ClothingStoreBackendApplication.class, args);
	}

}
