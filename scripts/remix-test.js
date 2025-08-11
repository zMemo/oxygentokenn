// Remix Testing Script for Oxygen Ecosystem
// Copy and paste this in Remix Console (Terminal tab)

// Contract addresses (update with your deployed addresses)
const addresses = {
    mockUSDT: "0xf8e81D47203A594245E36C48e151709F0C19fBe8",
    projectFactory: "0xD7ACd2a9FD159E69Bb102A1ca21C9a3e3A5F771B",
    globalOC: "0xd840735F4B6a0d1AF8Fa48EcE560f4778c007397",
    globalBuyback: "0x3903c0ac720556c950cc9C5e5037265b156c8849",
    nft: "0xDA0bab807633f07f013f94DD0E6A4F96F8742B53"
};

// Test functions
async function runFullTest() {
    console.log("🚀 Starting Oxygen Ecosystem Test...");
    
    try {
        // Step 1: Create Project
        console.log("📋 Step 1: Creating SELVA2025 project...");
        await createProject();
        
        // Step 2: Setup OM Sales
        console.log("🏪 Step 2: Setting up OM sales...");
        await setupOMSales();
        
        // Step 3: Buy OM
        console.log("💰 Step 3: Buying OM tokens...");
        await buyOM();
        
        // Step 4: Stake OM
        console.log("📈 Step 4: Staking OM tokens...");
        await stakeOM();
        
        // Step 5: Generate OC
        console.log("⚡ Step 5: Generating OC...");
        await generateOC();
        
        // Step 6: Claim rewards
        console.log("🎁 Step 6: Claiming OC rewards...");
        await claimRewards();
        
        // Step 7: Mint NFT
        console.log("🎨 Step 7: Minting NFT...");
        await mintNFT();
        
        // Step 8: Sell OC
        console.log("💱 Step 8: Selling OC for USDT...");
        await sellOC();
        
        console.log("✅ All tests completed successfully!");
        
    } catch (error) {
        console.error("❌ Test failed:", error);
    }
}

async function createProject() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    await factory.createProject(
        "SELVA2025",
        "100000000000000000000", // 100 OM
        1000,                     // Generate rate
        500,                      // Stake rate
        200000000                 // 200 USDT
    );
    console.log("✅ Project SELVA2025 created");
}

async function setupOMSales() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    const projectInfo = await factory.getProject("SELVA2025");
    
    // Approve and add OM to sale
    const omToken = await web3.eth.contract(ProjectOMTokenABI).at(projectInfo[1]);
    await omToken.approve(addresses.projectFactory, "20000000000000000000");
    await factory.addOMToProjectSale("SELVA2025", "20000000000000000000");
    console.log("✅ 20 OM added to sale");
}

async function buyOM() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    const projectInfo = await factory.getProject("SELVA2025");
    
    // Mint USDT and buy OM
    const usdt = await web3.eth.contract(MockUSDTABI).at(addresses.mockUSDT);
    await usdt.mint(web3.eth.accounts[0], "10000000000"); // 10,000 USDT
    
    const sellOM = await web3.eth.contract(SellOMABI).at(projectInfo[4]);
    await usdt.approve(projectInfo[4], "2000000000"); // 2000 USDT
    await sellOM.buyOM("10000000000000000000"); // 10 OM
    console.log("✅ Purchased 10 OM tokens");
}

async function stakeOM() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    const projectInfo = await factory.getProject("SELVA2025");
    
    const omToken = await web3.eth.contract(ProjectOMTokenABI).at(projectInfo[1]);
    const stake = await web3.eth.contract(StakeABI).at(projectInfo[3]);
    
    await omToken.approve(projectInfo[3], "5000000000000000000"); // 5 OM
    await stake.stake("5000000000000000000");
    console.log("✅ Staked 5 OM tokens");
}

async function generateOC() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    await factory.generateOCForProject("SELVA2025");
    console.log("✅ OC generated for SELVA2025");
}

async function claimRewards() {
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    const projectInfo = await factory.getProject("SELVA2025");
    
    const stake = await web3.eth.contract(StakeABI).at(projectInfo[3]);
    await stake.claimOC();
    console.log("✅ OC rewards claimed");
}

async function mintNFT() {
    const globalOC = await web3.eth.contract(OCTokenABI).at(addresses.globalOC);
    const nft = await web3.eth.contract(NFTABI).at(addresses.nft);
    
    await globalOC.approve(addresses.nft, "1000000000000000000000"); // 1000 OC
    await nft.burnAndMintCertificate("1000000000000000000000");
    console.log("✅ NFT minted successfully");
}

async function sellOC() {
    const globalOC = await web3.eth.contract(OCTokenABI).at(addresses.globalOC);
    const buyback = await web3.eth.contract(BuybackOCABI).at(addresses.globalBuyback);
    
    const balance = await globalOC.balanceOf(web3.eth.accounts[0]);
    const sellAmount = balance.div(2); // Sell half
    
    await globalOC.approve(addresses.globalBuyback, sellAmount);
    await buyback.sellOC(sellAmount);
    console.log("✅ OC sold for USDT");
}

// Helper function to check balances
async function checkBalances() {
    console.log("📊 Current Balances:");
    
    const factory = await web3.eth.contract(ProjectFactoryABI).at(addresses.projectFactory);
    const projectInfo = await factory.getProject("SELVA2025");
    
    const omToken = await web3.eth.contract(ProjectOMTokenABI).at(projectInfo[1]);
    const globalOC = await web3.eth.contract(OCTokenABI).at(addresses.globalOC);
    const usdt = await web3.eth.contract(MockUSDTABI).at(addresses.mockUSDT);
    const nft = await web3.eth.contract(NFTABI).at(addresses.nft);
    const stake = await web3.eth.contract(StakeABI).at(projectInfo[3]);
    
    const omBalance = await omToken.balanceOf(web3.eth.accounts[0]);
    const ocBalance = await globalOC.balanceOf(web3.eth.accounts[0]);
    const usdtBalance = await usdt.balanceOf(web3.eth.accounts[0]);
    const nftBalance = await nft.balanceOf(web3.eth.accounts[0]);
    const stakedOM = await stake.getStakedBalance(web3.eth.accounts[0]);
    
    console.log(`OM Balance: ${web3.fromWei(omBalance)} OM`);
    console.log(`OC Balance: ${web3.fromWei(ocBalance)} OC`);
    console.log(`USDT Balance: ${usdtBalance.div(1e6)} USDT`);
    console.log(`NFT Balance: ${nftBalance} NFTs`);
    console.log(`Staked OM: ${web3.fromWei(stakedOM)} OM`);
}

// Export functions for manual testing
console.log("🎯 Oxygen Ecosystem Testing Script Loaded!");
console.log("📋 Available functions:");
console.log("- runFullTest() - Run complete test suite");
console.log("- checkBalances() - Check current balances");
console.log("- createProject() - Create SELVA2025 project");
console.log("- setupOMSales() - Setup OM sales");
console.log("- buyOM() - Buy OM tokens");
console.log("- stakeOM() - Stake OM tokens");
console.log("- generateOC() - Generate OC");
console.log("- claimRewards() - Claim rewards");
console.log("- mintNFT() - Mint NFT");
console.log("- sellOC() - Sell OC");