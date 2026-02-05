/**
 * WEB3 CONFIGURATION
 * File cấu hình kết nối MetaMask và Web3
 */

// ============================================
// THÔNG TIN MẠNG CRONOS TESTNET
// ============================================
const CRONOS_TESTNET = {
  chainId: "0x152", // 338 in hex
  chainName: "Cronos Testnet",
  nativeCurrency: {
    name: "TCRO",
    symbol: "TCRO",
    decimals: 18,
  },
  rpcUrls: ["https://evm-t3.cronos.org"],
  blockExplorerUrls: ["https://explorer.cronos.org/testnet"],
};

// ============================================
// THÔNG TIN SMART CONTRACT
// ============================================
// ⚠️ QUAN TRỌNG: Thay đổi địa chỉ này sau khi deploy contract
const CONTRACT_ADDRESS = "0x8F8241B4E4A9f3A268F5b648532ab1E2caB51AAd"; // Địa chỉ contract sau khi deploy

// ABI của Smart Contract (Interface để tương tác)
const CONTRACT_ABI = [
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "auctionId",
        type: "uint256",
      },
      {
        indexed: true,
        internalType: "address",
        name: "seller",
        type: "address",
      },
      {
        indexed: false,
        internalType: "string",
        name: "productName",
        type: "string",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "startPrice",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "endTime",
        type: "uint256",
      },
    ],
    name: "AuctionCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "auctionId",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "address",
        name: "winner",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "finalPrice",
        type: "uint256",
      },
    ],
    name: "AuctionEnded",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "auctionId",
        type: "uint256",
      },
      {
        indexed: true,
        internalType: "address",
        name: "bidder",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "bidAmount",
        type: "uint256",
      },
    ],
    name: "BidPlaced",
    type: "event",
  },
  {
    inputs: [],
    name: "auctionCount",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    name: "auctions",
    outputs: [
      {
        internalType: "uint256",
        name: "id",
        type: "uint256",
      },
      {
        internalType: "address payable",
        name: "seller",
        type: "address",
      },
      {
        internalType: "string",
        name: "productName",
        type: "string",
      },
      {
        internalType: "string",
        name: "description",
        type: "string",
      },
      {
        internalType: "string",
        name: "imageURL",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "startPrice",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "currentPrice",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "highestBidder",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "endTime",
        type: "uint256",
      },
      {
        internalType: "bool",
        name: "ended",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "_productName",
        type: "string",
      },
      {
        internalType: "string",
        name: "_description",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "_startPrice",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "_duration",
        type: "uint256",
      },
      {
        internalType: "string",
        name: "_imageURL",
        type: "string",
      },
    ],
    name: "createAuction",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_auctionId",
        type: "uint256",
      },
    ],
    name: "endAuction",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_auctionId",
        type: "uint256",
      },
    ],
    name: "getAuction",
    outputs: [
      {
        internalType: "uint256",
        name: "id",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "seller",
        type: "address",
      },
      {
        internalType: "string",
        name: "productName",
        type: "string",
      },

      {
        internalType: "string",
        name: "description",
        type: "string",
      },
      {
        internalType: "string",
        name: "imageURL",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "startPrice",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "currentPrice",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "highestBidder",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "endTime",
        type: "uint256",
      },
      {
        internalType: "bool",
        name: "ended",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_auctionId",
        type: "uint256",
      },
    ],
    name: "isAuctionEnded",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_auctionId",
        type: "uint256",
      },
    ],
    name: "placeBid",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
];
// ============================================
// BIẾN TOÀN CỤC
// ============================================
let web3; // Instance của Web3
let contract; // Instance của Smart Contract
let userAccount; // Địa chỉ ví người dùng

// ============================================
// HÀM KIỂM TRA METAMASK
// ============================================
/**
 * Kiểm tra xem trình duyệt có cài đặt MetaMask không
 * @returns {boolean} true nếu có MetaMask, false nếu không
 */
function checkMetaMask() {
  if (typeof window.ethereum !== "undefined") {
    console.log("✅ MetaMask đã được cài đặt!");
    return true;
  } else {
    console.log("❌ Vui lòng cài đặt MetaMask!");
    alert(
      "Vui lòng cài đặt MetaMask để sử dụng ứng dụng này!\nTải tại: https://metamask.io",
    );
    return false;
  }
}

// ============================================
// HÀM KẾT NỐI VÍ METAMASK
// ============================================
/**
 * Kết nối với ví MetaMask và lấy địa chỉ người dùng
 * @returns {Promise<string>} Địa chỉ ví người dùng
 */
async function connectWallet() {
  try {
    // Kiểm tra MetaMask
    if (!checkMetaMask()) {
      return null;
    }

    // Yêu cầu kết nối ví
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    userAccount = accounts[0];
    console.log("✅ Đã kết nối ví:", userAccount);

    // Khởi tạo Web3
    web3 = new Web3(window.ethereum);

    // Kiểm tra và chuyển sang mạng Cronos Testnet nếu cần
    await switchToCronosTestnet();

    // Khởi tạo contract
    contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);

    // Lắng nghe sự kiện thay đổi tài khoản
    window.ethereum.on("accountsChanged", function (accounts) {
      userAccount = accounts[0];
      console.log("🔄 Đã chuyển tài khoản:", userAccount);
      location.reload(); // Tải lại trang khi đổi tài khoản
    });

    // Lắng nghe sự kiện thay đổi mạng
    window.ethereum.on("chainChanged", function (chainId) {
      console.log("🔄 Đã chuyển mạng:", chainId);
      location.reload(); // Tải lại trang khi đổi mạng
    });

    return userAccount;
  } catch (error) {
    console.error("❌ Lỗi khi kết nối ví:", error);
    alert("Không thể kết nối ví. Vui lòng thử lại!");
    return null;
  }
}

// ============================================
// HÀM CHUYỂN SANG MẠNG CRONOS TESTNET
// ============================================
/**
 * Kiểm tra và chuyển sang mạng Cronos Testnet
 */
async function switchToCronosTestnet() {
  try {
    // Lấy chainId hiện tại
    const chainId = await window.ethereum.request({ method: "eth_chainId" });

    // Nếu đã ở Cronos Testnet thì không cần chuyển
    if (chainId === CRONOS_TESTNET.chainId) {
      console.log("✅ Đã kết nối Cronos Testnet");
      return;
    }

    // Yêu cầu chuyển mạng
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: CRONOS_TESTNET.chainId }],
      });
      console.log("✅ Đã chuyển sang Cronos Testnet");
    } catch (switchError) {
      // Nếu mạng chưa được thêm vào MetaMask, thêm mới
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [CRONOS_TESTNET],
          });
          console.log("✅ Đã thêm và chuyển sang Cronos Testnet");
        } catch (addError) {
          console.error("❌ Lỗi khi thêm mạng:", addError);
          throw addError;
        }
      } else {
        throw switchError;
      }
    }
  } catch (error) {
    console.error("❌ Lỗi khi chuyển mạng:", error);
    alert(
      "Không thể chuyển sang Cronos Testnet. Vui lòng chuyển thủ công trong MetaMask!",
    );
  }
}

// ============================================
// HÀM CHUYỂN ĐỔI ĐƠN VỊ
// ============================================
/**
 * Chuyển từ CRO sang Wei (1 CRO = 10^18 Wei)
 * @param {string|number} cro Số lượng CRO
 * @returns {string} Số lượng Wei
 */
function croToWei(cro) {
  return web3.utils.toWei(cro.toString(), "ether");
}

/**
 * Chuyển từ Wei sang CRO
 * @param {string|number} wei Số lượng Wei
 * @returns {string} Số lượng CRO
 */
function weiToCro(wei) {
  return web3.utils.fromWei(wei.toString(), "ether");
}

// ============================================
// HÀM RÚT NGẮN ĐỊA CHỈ VÍ
// ============================================
/**
 * Rút ngắn địa chỉ ví để hiển thị (0x1234...5678)
 * @param {string} address Địa chỉ ví đầy đủ
 * @returns {string} Địa chỉ đã rút ngắn
 */
function shortenAddress(address) {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

// ============================================
// HÀM FORMAT THỜI GIAN
// ============================================
/**
 * Chuyển timestamp thành chuỗi thời gian dễ đọc
 * @param {number} timestamp Timestamp (giây)
 * @returns {string} Chuỗi thời gian
 */
function formatTime(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString("vi-VN");
}

/**
 * Tính thời gian còn lại
 * @param {number} endTime Timestamp kết thúc (giây)
 * @returns {string} Chuỗi thời gian còn lại
 */
function getTimeRemaining(endTime) {
  const now = Math.floor(Date.now() / 1000);
  const remaining = endTime - now;

  if (remaining <= 0) {
    return "Đã kết thúc";
  }

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) {
    return `${days} ngày ${hours} giờ`;
  } else if (hours > 0) {
    return `${hours} giờ ${minutes} phút`;
  } else {
    return `${minutes} phút`;
  }
}

// ============================================
// KHỞI TẠO KHI TRANG LOAD
// ============================================
window.addEventListener("load", function () {
  console.log("🚀 Ứng dụng đấu giá blockchain đã sẵn sàng!");

  // Kiểm tra MetaMask
  checkMetaMask();
});
