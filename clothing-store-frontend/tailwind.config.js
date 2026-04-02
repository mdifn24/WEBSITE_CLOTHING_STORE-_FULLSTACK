/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "sans-serif"], // Đặt Montserrat làm font mặc định
      },
      colors: {
        vercel: {
          dark: "#000000", // Nền chính đen tuyền
          card: "#111111", // Nền cho Sidebar, Card
          border: "#333333", // Viền mỏng
          hover: "#222222", // Hiệu ứng hover
          text: "#EAEAEA", // Chữ màu trắng xám dễ đọc
          muted: "#888888", // Chữ phụ (placeholder, label nhỏ)
          primary: "#EDEDED", // Nút bấm chính
          primaryHover: "#FFFFFF",
        },
      },
    },
  },
  plugins: [],
};
