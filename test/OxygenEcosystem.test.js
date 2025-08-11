const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Oxygen Ecosystem Full Test", function () {
    let owner, user1, user2;
    let mockUSDT, projectFactory, globalOC, globalBuyback, nft;
    let projectOMToken, generateOC, stake, sellOM;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();

        // Deploy MockUSDT
        const MockUSDT = await ethers.getContractFactory("MockUSDT");
        mockUSDT = await MockUSDT.deploy();

        // Deploy ProjectFactory
        const ProjectFactory = await ethers.getContractFactory("ProjectFactory");
        projectFactory = await ProjectFactory.deploy(mockUSDT.address);

        // Get global contracts
        const globalOCAddress = await projectFactory.getGlobalOCToken();
        const globalBuybackAddress = await projectFactory.getGlobalBuybackOC();

        globalOC = await ethers.getContractAt("OCToken", globalOCAddress);
        globalBuyback = await ethers.getContractAt("BuybackOC", globalBuybackAddress);

        // Deploy NFT
        const NFT = await ethers.getContractFactory("NFT");
        nft = await NFT.deploy(globalOCAddress, ethers.utils.parseEther("1000"));

        // Create SELVA2025 project
        await projectFactory.createProject(
            "SELVA2025",
            ethers.utils.parseEther("100"), // 100 OM
            1000, // Generate rate
            500,  // Stake rate
            200000000 // 200 USDT (6 decimals)
        );

        // Get project contracts
        const projectInfo = await projectFactory.getProject("SELVA2025");
        
        projectOMToken = await ethers.getContractAt("ProjectOMToken", projectInfo[1]);
        generateOC = await ethers.getContractAt("GenerateOC", projectInfo[2]);
        stake = await ethers.getContractAt("Stake", projectInfo[3]);
        sellOM = await ethers.getContractAt("SellOM", projectInfo[4]);
    });

    describe("Complete Ecosystem Flow", function () {
        it("Should execute full user journey", async function () {
            console.log("🚀 Starting Full Ecosystem Test...");

            // Step 1: Setup OM Sales
            console.log("📋 Step 1: Setting up OM sales...");
            await projectOMToken.approve(projectFactory.address, ethers.utils.parseEther("20"));
            await projectFactory.addOMToProjectSale("SELVA2025", ethers.utils.parseEther("20"));
            
            const availableOM = await sellOM.availableOM();
            expect(availableOM).to.equal(ethers.utils.parseEther("20"));
            console.log("✅ 20 OM added to sale");

            // Step 2: User buys OM
            console.log("💰 Step 2: User buying OM...");
            await mockUSDT.mint(user1.address, "10000000000"); // 10,000 USDT
            await mockUSDT.connect(user1).approve(sellOM.address, "2000000000"); // 2000 USDT
            await sellOM.connect(user1).buyOM(ethers.utils.parseEther("10")); // 10 OM

            const userOMBalance = await projectOMToken.balanceOf(user1.address);
            expect(userOMBalance).to.equal(ethers.utils.parseEther("10"));
            console.log("✅ User purchased 10 OM tokens");

            // Step 3: User stakes OM
            console.log("📈 Step 3: User staking OM...");
            await projectOMToken.connect(user1).approve(stake.address, ethers.utils.parseEther("5"));
            await stake.connect(user1).stake(ethers.utils.parseEther("5"));

            const stakedBalance = await stake.getStakedBalance(user1.address);
            expect(stakedBalance).to.equal(ethers.utils.parseEther("5"));
            console.log("✅ User staked 5 OM tokens");

            // Step 4: Generate OC
            console.log("⚡ Step 4: Generating OC...");
            await projectFactory.generateOCForProject("SELVA2025");
            
            const stakeOCBalance = await globalOC.balanceOf(stake.address);
            expect(stakeOCBalance).to.be.gt(0);
            console.log("✅ OC generated and distributed");

            // Step 5: User claims rewards
            console.log("🎁 Step 5: User claiming rewards...");
            await stake.connect(user1).claimOC();
            
            const userOCBalance = await globalOC.balanceOf(user1.address);
            expect(userOCBalance).to.be.gt(0);
            console.log("✅ User claimed OC rewards");

            // Step 6: User mints NFT
            console.log("🎨 Step 6: User minting NFT...");
            const burnRequirement = await nft.burnRequirement();
            if (userOCBalance.gte(burnRequirement)) {
                await globalOC.connect(user1).approve(nft.address, burnRequirement);
                await nft.connect(user1).burnAndMintCertificate(burnRequirement);
                
                const nftBalance = await nft.balanceOf(user1.address);
                expect(nftBalance).to.equal(1);
                console.log("✅ User minted NFT successfully");
            } else {
                console.log("⚠️  Not enough OC for NFT minting");
            }

            // Step 7: User sells remaining OC
            console.log("💱 Step 7: User selling OC...");
            const remainingOC = await globalOC.balanceOf(user1.address);
            if (remainingOC.gt(0)) {
                await globalOC.connect(user1).approve(globalBuyback.address, remainingOC);
                await globalBuyback.connect(user1).sellOC(remainingOC);
                console.log("✅ User sold OC for USDT");
            }

            // Final balance check
            console.log("📊 Final Balances:");
            const finalOMBalance = await projectOMToken.balanceOf(user1.address);
            const finalOCBalance = await globalOC.balanceOf(user1.address);
            const finalUSDTBalance = await mockUSDT.balanceOf(user1.address);
            const finalNFTBalance = await nft.balanceOf(user1.address);
            const finalStakedOM = await stake.getStakedBalance(user1.address);

            console.log(`OM Balance: ${ethers.utils.formatEther(finalOMBalance)} OM`);
            console.log(`OC Balance: ${ethers.utils.formatEther(finalOCBalance)} OC`);
            console.log(`USDT Balance: ${finalUSDTBalance.div(1e6)} USDT`);
            console.log(`NFT Balance: ${finalNFTBalance} NFTs`);
            console.log(`Staked OM: ${ethers.utils.formatEther(finalStakedOM)} OM`);

            console.log("🎉 Full ecosystem test completed successfully!");
        });

        it("Should handle multiple users", async function () {
            console.log("👥 Testing multiple users...");

            // Setup sales
            await projectOMToken.approve(projectFactory.address, ethers.utils.parseEther("20"));
            await projectFactory.addOMToProjectSale("SELVA2025", ethers.utils.parseEther("20"));

            // User 1 buys and stakes
            await mockUSDT.mint(user1.address, "5000000000");
            await mockUSDT.connect(user1).approve(sellOM.address, "1000000000");
            await sellOM.connect(user1).buyOM(ethers.utils.parseEther("5"));
            await projectOMToken.connect(user1).approve(stake.address, ethers.utils.parseEther("3"));
            await stake.connect(user1).stake(ethers.utils.parseEther("3"));

            // User 2 buys and stakes
            await mockUSDT.mint(user2.address, "5000000000");
            await mockUSDT.connect(user2).approve(sellOM.address, "1000000000");
            await sellOM.connect(user2).buyOM(ethers.utils.parseEther("5"));
            await projectOMToken.connect(user2).approve(stake.address, ethers.utils.parseEther("2"));
            await stake.connect(user2).stake(ethers.utils.parseEther("2"));

            // Generate and distribute OC
            await projectFactory.generateOCForProject("SELVA2025");

            // Both users claim
            await stake.connect(user1).claimOC();
            await stake.connect(user2).claimOC();

            const user1OCBalance = await globalOC.balanceOf(user1.address);
            const user2OCBalance = await globalOC.balanceOf(user2.address);

            expect(user1OCBalance).to.be.gt(user2OCBalance); // User1 staked more, should get more
            console.log("✅ Multiple users handled correctly");
        });
    });
});