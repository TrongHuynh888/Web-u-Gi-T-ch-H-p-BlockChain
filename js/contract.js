/**
 * CONTRACT INTERACTION
 * File chứa các hàm tương tác với Smart Contract
 */

// ============================================
// TẠO PHIÊN ĐẤU GIÁ MỚI
// ============================================
/**
 * Tạo một phiên đấu giá mới trên blockchain
 * @param {string} productName Tên sản phẩm
 * @param {number} startPrice Giá khởi điểm (CRO)
 * @param {number} duration Thời gian đấu giá (giây)
 * @returns {Promise<object>} Kết quả transaction
 */
async function createAuction(
  productName,
  description,
  startPrice,
  duration,
  imageURL,
) {
  try {
    console.log("📝 Đang tạo phiên đấu giá...");

    // Chuyển giá từ CRO sang Wei
    const startPriceWei = croToWei(startPrice);

    // Gọi hàm createAuction trên Smart Contract
    const tx = await contract.methods
      .createAuction(
        productName,
        description,
        startPriceWei,
        duration,
        imageURL,
      )
      .send({ from: userAccount });

    console.log("✅ Tạo phiên đấu giá thành công!");
    console.log("Transaction hash:", tx.transactionHash);

    // Lấy auctionId từ event
    const auctionId = tx.events.AuctionCreated.returnValues.auctionId;

    return {
      success: true,
      transactionHash: tx.transactionHash,
      auctionId: auctionId,
    };
  } catch (error) {
    console.error("❌ Lỗi khi tạo phiên đấu giá:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

// ============================================
// ĐẤU GIÁ SẢN PHẨM
// ============================================
/**
 * Đặt giá cho một phiên đấu giá
 * @param {number} auctionId ID phiên đấu giá
 * @param {number} bidAmount Số tiền đấu giá (CRO)
 * @returns {Promise<object>} Kết quả transaction
 */
async function placeBid(auctionId, bidAmount) {
  try {
    console.log("💰 Đang đấu giá...");

    // Chuyển số tiền từ CRO sang Wei
    const bidAmountWei = croToWei(bidAmount);

    // Gọi hàm placeBid trên Smart Contract
    const tx = await contract.methods.placeBid(auctionId).send({
      from: userAccount,
      value: bidAmountWei,
    });

    console.log("✅ Đấu giá thành công!");
    console.log("Transaction hash:", tx.transactionHash);

    return {
      success: true,
      transactionHash: tx.transactionHash,
    };
  } catch (error) {
    console.error("❌ Lỗi khi đấu giá:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

// ============================================
// KẾT THÚC ĐẤU GIÁ
// ============================================
/**
 * Kết thúc một phiên đấu giá
 * @param {number} auctionId ID phiên đấu giá
 * @returns {Promise<object>} Kết quả transaction
 */
async function endAuction(auctionId) {
  try {
    console.log("🏁 Đang kết thúc đấu giá...");

    // Gọi hàm endAuction trên Smart Contract
    const tx = await contract.methods
      .endAuction(auctionId)
      .send({ from: userAccount });

    console.log("✅ Kết thúc đấu giá thành công!");
    console.log("Transaction hash:", tx.transactionHash);

    return {
      success: true,
      transactionHash: tx.transactionHash,
    };
  } catch (error) {
    console.error("❌ Lỗi khi kết thúc đấu giá:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

// ============================================
// LẤY THÔNG TIN PHIÊN ĐẤU GIÁ
// ============================================
/**
 * Lấy thông tin chi tiết một phiên đấu giá
 * @param {number} auctionId ID phiên đấu giá
 * @returns {Promise<object>} Thông tin phiên đấu giá
 */
async function getAuction(auctionId) {
  try {
    // Gọi hàm getAuction trên Smart Contract
    const auction = await contract.methods.getAuction(auctionId).call();

    // Chuyển đổi dữ liệu
    return {
      id: auction.id,
      seller: auction.seller,
      productName: auction.productName,
      description: auction.description,
      imageURL: auction.imageURL,
      startPrice: weiToCro(auction.startPrice),
      currentPrice: weiToCro(auction.currentPrice),
      highestBidder: auction.highestBidder,
      endTime: parseInt(auction.endTime),
      ended: auction.ended,
    };
  } catch (error) {
    console.error("❌ Lỗi khi lấy thông tin đấu giá:", error);
    return null;
  }
}

// ============================================
// LẤY TỔNG SỐ PHIÊN ĐẤU GIÁ
// ============================================
/**
 * Lấy tổng số phiên đấu giá đã tạo
 * @returns {Promise<number>} Số lượng phiên đấu giá
 */
async function getAuctionCount() {
  try {
    const count = await contract.methods.auctionCount().call();
    return parseInt(count);
  } catch (error) {
    console.error("❌ Lỗi khi lấy số lượng đấu giá:", error);
    return 0;
  }
}

// ============================================
// LẤY DANH SÁCH TẤT CẢ PHIÊN ĐẤU GIÁ
// ============================================
/**
 * Lấy danh sách tất cả các phiên đấu giá
 * @returns {Promise<Array>} Mảng các phiên đấu giá
 */
async function getAllAuctions() {
  try {
    const count = await getAuctionCount();
    const auctions = [];

    // Lấy thông tin từng phiên đấu giá
    for (let i = 1; i <= count; i++) {
      const auction = await getAuction(i);
      if (auction) {
        auctions.push(auction);
      }
    }

    return auctions;
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách đấu giá:", error);
    return [];
  }
}

// ============================================
// LẮNG NGHE SỰ KIỆN TỪ CONTRACT
// ============================================
/**
 * Lắng nghe sự kiện AuctionCreated
 * @param {function} callback Hàm callback khi có sự kiện
 */
function listenAuctionCreated(callback) {
  contract.events
    .AuctionCreated({
      fromBlock: "latest",
    })
    .on("data", function (event) {
      console.log("🎉 Phiên đấu giá mới:", event.returnValues);
      if (callback) callback(event.returnValues);
    })
    .on("error", console.error);
}

/**
 * Lắng nghe sự kiện BidPlaced
 * @param {function} callback Hàm callback khi có sự kiện
 */
function listenBidPlaced(callback) {
  contract.events
    .BidPlaced({
      fromBlock: "latest",
    })
    .on("data", function (event) {
      console.log("💰 Có người đấu giá:", event.returnValues);
      if (callback) callback(event.returnValues);
    })
    .on("error", console.error);
}

/**
 * Lắng nghe sự kiện AuctionEnded
 * @param {function} callback Hàm callback khi có sự kiện
 */
function listenAuctionEnded(callback) {
  contract.events
    .AuctionEnded({
      fromBlock: "latest",
    })
    .on("data", function (event) {
      console.log("🏁 Đấu giá kết thúc:", event.returnValues);
      if (callback) callback(event.returnValues);
    })
    .on("error", console.error);
}
