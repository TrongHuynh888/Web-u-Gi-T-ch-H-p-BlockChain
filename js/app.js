/**
 * APPLICATION LOGIC
 * File chứa logic chính của ứng dụng
 */

// ============================================
// KHỞI TẠO KHI TRANG LOAD
// ============================================
document.addEventListener("DOMContentLoaded", async function () {
  console.log("🚀 Khởi động ứng dụng...");

  // Xử lý nút kết nối ví
  const connectBtn = document.getElementById("connectWallet");
  if (connectBtn) {
    connectBtn.addEventListener("click", handleConnectWallet);
  }

  // Kiểm tra xem đã kết nối ví chưa
  if (typeof window.ethereum !== "undefined") {
    const accounts = await window.ethereum.request({ method: "eth_accounts" });
    if (accounts.length > 0) {
      await handleConnectWallet();
    }
  }
});

// ============================================
// XỬ LÝ KẾT NỐI VÍ
// ============================================
async function handleConnectWallet() {
  const address = await connectWallet();

  if (address) {
    // Ẩn nút kết nối, hiển thị thông tin ví
    const connectBtn = document.getElementById("connectWallet");
    const walletInfo = document.getElementById("walletInfo");
    const walletAddress = document.getElementById("walletAddress");

    if (connectBtn) connectBtn.style.display = "none";
    if (walletInfo) walletInfo.style.display = "flex";
    if (walletAddress) walletAddress.textContent = shortenAddress(address);

    // Tải dữ liệu tùy theo trang
    const currentPage = window.location.pathname.split("/").pop();

    switch (currentPage) {
      case "index.html":
      case "":
        await loadProducts();
        break;
      case "detail.html":
        await loadProductDetail();
        break;
      case "profile.html":
        await loadUserProfile();
        break;
    }
  }
}

// ============================================
// TRANG CHỦ - LOAD DANH SÁCH SẢN PHẨM
// ============================================
async function loadProducts() {
  try {
    const productsGrid = document.getElementById("productsGrid");
    if (!productsGrid) return;

    productsGrid.innerHTML = '<div class="loading">Đang tải sản phẩm...</div>';

    // Lấy danh sách từ Smart Contract
    const auctions = await getAllAuctions();

    if (auctions.length === 0) {
      productsGrid.innerHTML =
        '<div class="message info">Chưa có sản phẩm đấu giá nào</div>';
      return;
    }

    // Hiển thị từng sản phẩm
    productsGrid.innerHTML = "";
    auctions.forEach((auction) => {
      const card = createProductCard(auction);
      productsGrid.appendChild(card);
    });
  } catch (error) {
    console.error("❌ Lỗi khi tải sản phẩm:", error);
    document.getElementById("productsGrid").innerHTML =
      '<div class="message error">Không thể tải danh sách sản phẩm</div>';
  }
}

/**
 * Tạo card hiển thị sản phẩm
 */
function createProductCard(auction) {
  const card = document.createElement("div");
  card.className = "product-card";

  const timeRemaining = getTimeRemaining(auction.endTime);
  const status = auction.ended ? "Đã kết thúc" : timeRemaining;

  card.innerHTML = `
        <img src="${auction.imageURL}" 
     alt="${auction.productName}"
     class="product-image"
     onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        <div class="product-info">
            <h3 class="product-name">${auction.productName}</h3>
            <div class="product-price">
                <div>
                    <div class="price-label">Giá khởi điểm</div>
                    <div class="price-value">${auction.startPrice} CRO</div>
                </div>
                <div>
                    <div class="price-label">Giá hiện tại</div>
                    <div class="price-value">${auction.currentPrice} CRO</div>
                </div>
            </div>
            <div class="product-time">⏰ ${status}</div>
            <button class="btn-view" onclick="viewProduct(${auction.id})">
                Xem chi tiết
            </button>
        </div>
    `;

  return card;
}

/**
 * Xem chi tiết sản phẩm
 */
function viewProduct(auctionId) {
  window.location.href = `detail.html?id=${auctionId}`;
}

// ============================================
// TRANG TẠO SẢN PHẨM
// ============================================
// Xử lý form tạo sản phẩm
const createForm = document.getElementById("createForm");
if (createForm) {
  createForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Kiểm tra đã kết nối ví chưa
    if (!userAccount) {
      alert("Vui lòng kết nối ví trước!");
      return;
    }

    // Lấy dữ liệu từ form
    const productName = document.getElementById("productName").value;
    const startPrice = document.getElementById("startPrice").value;
    const duration = document.getElementById("duration").value;
    const imageUrl = document.getElementById("imageUrl").value;
    const description = document.getElementById("description").value;

    // Validate
    if (!productName || !startPrice || !duration) {
      alert("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    // Chuyển thời gian từ phút sang giây
    const durationInSeconds = parseInt(duration) * 60;

    // Disable nút submit
    const submitBtn = document.getElementById("submitBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang xử lý...";

    try {
      // Tạo phiên đấu giá trên blockchain
      const result = await createAuction(
        productName,
        description,
        startPrice,
        durationInSeconds,
        imageUrl,
      );

      if (result.success) {
        alert(
          "✅ Tạo phiên đấu giá thành công!\nTransaction: " +
            result.transactionHash,
        );

        // TODO: Lưu thông tin vào MySQL database
        // Ở đây bạn cần gọi API backend để lưu vào database

        // Chuyển về trang chủ
        window.location.href = "index.html";
      } else {
        alert("❌ Lỗi: " + result.error);
      }
    } catch (error) {
      console.error("❌ Lỗi:", error);
      alert("Có lỗi xảy ra. Vui lòng thử lại!");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Đăng sản phẩm";
    }
  });
}

// ============================================
// TRANG CHI TIẾT SẢN PHẨM
// ============================================
async function loadProductDetail() {
  try {
    // Lấy auctionId từ URL
    const urlParams = new URLSearchParams(window.location.search);
    const auctionId = urlParams.get("id");

    if (!auctionId) {
      document.getElementById("detailContainer").innerHTML =
        '<div class="message error">Không tìm thấy sản phẩm</div>';
      return;
    }

    // Lấy thông tin từ Smart Contract
    const auction = await getAuction(auctionId);

    if (!auction) {
      document.getElementById("detailContainer").innerHTML =
        '<div class="message error">Không thể tải thông tin sản phẩm</div>';
      return;
    }

    // Hiển thị thông tin
    document.getElementById("productName").textContent = auction.productName;

    // Kiểm tra nếu có link ảnh thì hiện, không thì hiện ảnh mặc định
    if (auction.imageURL && auction.imageURL.length > 10) {
      document.getElementById("productImage").src = auction.imageURL;
    } else {
      document.getElementById("productImage").src =
        "https://via.placeholder.com/400x300?text=No+Image";
    }

    // Gán Mô tả sản phẩm
    const descElement = document.getElementById("productDescription");
    if (descElement) {
      // Nếu mô tả rỗng thì hiện thông báo
      descElement.textContent =
        auction.description || "Người bán không nhập mô tả cho sản phẩm này.";
    }

    document.getElementById("startPrice").textContent =
      auction.startPrice + " CRO";
    document.getElementById("currentPrice").textContent =
      auction.currentPrice + " CRO";
    document.getElementById("seller").textContent = shortenAddress(
      auction.seller,
    );
    // 1. Hiển thị ngày kết thúc (Giữ nguyên định dạng ngày tháng)
    const endDate = new Date(auction.endTime * 1000);
    document.getElementById("endTime").textContent =
      endDate.toLocaleString("vi-VN");

    // 2. Xử lý đếm ngược từng giây (Real-time)
    const timeElement = document.getElementById("timeRemaining");

    // Hàm cập nhật bộ đếm
    const updateCountdown = () => {
      const now = Math.floor(Date.now() / 1000);
      const distance = auction.endTime - now;

      // Nếu đã hết giờ
      if (distance < 0) {
        timeElement.textContent = "Đã kết thúc";
        timeElement.style.color = "red";
        timeElement.style.fontWeight = "bold";
        if (window.detailTimer) clearInterval(window.detailTimer);
        return;
      }

      // Tính toán ngày, giờ, phút, giây
      const days = Math.floor(distance / (60 * 60 * 24));
      const hours = Math.floor((distance % (60 * 60 * 24)) / (60 * 60));
      const minutes = Math.floor((distance % (60 * 60)) / 60);
      const seconds = Math.floor(distance % 60);

      // Hiển thị ra màn hình
      let timeString = "";
      if (days > 0) timeString += `${days} ngày `;
      timeString += `${hours} giờ ${minutes} phút ${seconds} giây`;

      timeElement.textContent = timeString;
      timeElement.style.color = "#2ecc71"; // Màu xanh
    };

    // Chạy ngay lập tức 1 lần (để không bị delay 1 giây đầu)
    updateCountdown();

    // Cài đặt lặp lại mỗi 1 giây
    if (window.detailTimer) clearInterval(window.detailTimer); // Xóa timer cũ nếu có
    window.detailTimer = setInterval(updateCountdown, 1000);

    if (
      auction.highestBidder !== "0x0000000000000000000000000000000000000000"
    ) {
      document.getElementById("highestBidder").textContent = shortenAddress(
        auction.highestBidder,
      );
    } else {
      document.getElementById("highestBidder").textContent = "Chưa có";
    }

    // Xử lý form đấu giá
    const bidForm = document.getElementById("bidForm");
    if (bidForm) {
      bidForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        if (!userAccount) {
          alert("Vui lòng kết nối ví trước!");
          return;
        }

        const bidAmount = document.getElementById("bidAmount").value;

        if (
          !bidAmount ||
          parseFloat(bidAmount) <= parseFloat(auction.currentPrice)
        ) {
          alert("Số tiền đấu giá phải lớn hơn giá hiện tại!");
          return;
        }

        const bidBtn = document.getElementById("bidBtn");
        bidBtn.disabled = true;
        bidBtn.textContent = "Đang xử lý...";

        try {
          const result = await placeBid(auctionId, bidAmount);

          if (result.success) {
            alert(
              "✅ Đấu giá thành công!\nTransaction: " + result.transactionHash,
            );
            location.reload();
          } else {
            alert("❌ Lỗi: " + result.error);
            console.log(result.error);
          }
        } catch (error) {
          console.error("❌ Lỗi:", error);
          alert("Có lỗi xảy ra. Vui lòng thử lại!");
        } finally {
          bidBtn.disabled = false;
          bidBtn.textContent = "Đấu giá";
        }
      });
    }
  } catch (error) {
    console.error("❌ Lỗi khi tải chi tiết:", error);
    document.getElementById("detailContainer").innerHTML =
      '<div class="message error">Không thể tải thông tin sản phẩm</div>';
  }
}

// ============================================
// TRANG CÁ NHÂN
// ============================================
async function loadUserProfile() {
  try {
    if (!userAccount) {
      document.getElementById("profileContainer").innerHTML =
        '<div class="message info">Vui lòng kết nối ví để xem thông tin</div>';
      return;
    }

    // Hiển thị địa chỉ ví
    document.getElementById("userWallet").textContent = userAccount;

    // Lấy danh sách tất cả phiên đấu giá
    const allAuctions = await getAllAuctions();

    // Lọc sản phẩm của user
    const myProducts = allAuctions.filter(
      (a) => a.seller.toLowerCase() === userAccount.toLowerCase(),
    );

    // Lọc lịch sử đấu giá của user
    const myBids = allAuctions.filter(
      (a) => a.highestBidder.toLowerCase() === userAccount.toLowerCase(),
    );

    // Hiển thị sản phẩm đã đăng
    const myProductsList = document.getElementById("myProductsList");
    if (myProducts.length === 0) {
      myProductsList.innerHTML =
        '<tr><td colspan="5" class="text-center">Chưa có sản phẩm nào</td></tr>';
    } else {
      const currentTime = Math.floor(Date.now() / 1000); // Lấy thời gian hiện tại
      myProductsList.innerHTML = myProducts
        .map((p) => {
          // Tính toán trạng thái chính xác
          let statusText = "Đang diễn ra";
          let statusClass = "text-green"; // (Tùy chọn) Thêm class CSS nếu muốn đổi màu

          // Nếu (Đã kết thúc trên blockchain) HOẶC (Hết thời gian)
          if (p.ended || currentTime >= p.endTime) {
            statusText = "Đã kết thúc";
            statusClass = "text-red";
          }

          return `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.productName}</td>
                    <td>${p.startPrice} CRO</td>
                    <td>${p.currentPrice} CRO</td>
                    <td class="${statusClass}">${statusText}</td> </tr>
            `;
        })
        .join("");
    }

    // Hiển thị lịch sử đấu giá
    const bidHistoryList = document.getElementById("bidHistoryList");
    if (myBids.length === 0) {
      bidHistoryList.innerHTML =
        '<tr><td colspan="4" class="text-center">Chưa có lịch sử đấu giá</td></tr>';
    } else {
      // Lấy thời gian hiện tại (nếu chưa khai báo ở trên thì khai báo lại cho chắc)
      const currentTime = Math.floor(Date.now() / 1000);

      bidHistoryList.innerHTML = myBids
        .map((b) => {
          // 1. Kiểm tra thời gian
          const currentTime = Math.floor(Date.now() / 1000);
          const isEnded = b.ended || currentTime >= b.endTime;

          // 2. Kiểm tra xem mình có đang thắng không?
          // (So sánh người cao nhất hiện tại với ví của mình)
          const isWinner =
            b.highestBidder.toLowerCase() === userAccount.toLowerCase();

          let resultText = "";
          let resultClass = "";

          // --- LOGIC TRẠNG THÁI ---
          if (!isEnded) {
            // TH1: Chưa hết giờ -> Luôn là "Đang đấu"
            // (Dù đang nhất hay nhì thì cuộc chơi vẫn chưa tàn)
            resultText = "⏳ Đang đấu";
            resultClass = "text-yellow";
          } else {
            // TH2: Đã hết giờ -> Lúc này mới xét Thắng/Thua
            if (isWinner) {
              resultText = "✅ Thành công";
              resultClass = "text-green"; // Xanh lá
            } else {
              resultText = "❌ Kết thúc";
              resultClass = "text-gray"; // Xám (biểu thị đã trượt)
            }
          }

          // 3. Trả về HTML
          return `
                <tr>
                    <td>${b.id}</td>
                    <td>${b.productName}</td>
                    <td>${b.currentPrice} CRO</td>
                    <td class="${resultClass}">
                        ${resultText}
                    </td>
                </tr>
            `;
        })
        .join("");
    }

    // ✅ Cập nhật thống kê con số
    const totalProductsElement = document.getElementById("totalProducts");
    if (totalProductsElement)
      totalProductsElement.textContent = myProducts.length;

    const totalBidsElement = document.getElementById("totalBids");
    if (totalBidsElement) totalBidsElement.textContent = myBids.length;
  } catch (error) {
    console.error("❌ Lỗi khi tải profile:", error);
    document.getElementById("profileContainer").innerHTML =
      '<div class="message error">Không thể tải thông tin người dùng</div>';
  }
}
