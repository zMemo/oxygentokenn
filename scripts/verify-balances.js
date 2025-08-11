// Script para verificar balances y allowances
async function verifyBalances() {
    console.log("🔍 Verificando balances y permisos...\n");

    // Direcciones
    const MY_ADDRESS = "0x5B38Da6a701c568545dCfcB03FcB875f56beddC4";
    const SELLOM_ADDRESS = "0xD2584513a204D00a1f6B4102Bb541FaF746DA478";
    const USDT_ADDRESS = "0x7FDc955b5E2547CC67759eDba3fd5d7027b9Bd66";
    const OMTOKEN_ADDRESS = "0xaFaf5eaee39f257949024b23e7ebc4d7b3B4C609";

    try {
        // 1. Verificar SellOM
        const sellOM = await ethers.getContractAt("SellOM", SELLOM_ADDRESS);
        const availableOM = await sellOM.getAvailableOM();
        const pricePerOM = await sellOM.getPricePerOM();
        console.log("📊 SellOM Status:");
        console.log("- OM Disponibles:", ethers.utils.formatEther(availableOM), "OM");
        console.log("- Precio por OM:", pricePerOM / 1e6, "USDT");

        // 2. Verificar OMToken
        const omToken = await ethers.getContractAt("ProjectOMToken", OMTOKEN_ADDRESS);
        const sellOMBalance = await omToken.balanceOf(SELLOM_ADDRESS);
        console.log("\n💰 Balance de OM en SellOM:", ethers.utils.formatEther(sellOMBalance), "OM");

        // 3. Verificar USDT
        const usdt = await ethers.getContractAt("MockUSDT", USDT_ADDRESS);
        const myUSDTBalance = await usdt.balanceOf(MY_ADDRESS);
        const usdtAllowance = await usdt.allowance(MY_ADDRESS, SELLOM_ADDRESS);
        console.log("\n💵 USDT Status:");
        console.log("- Tu balance:", myUSDTBalance / 1e6, "USDT");
        console.log("- Allowance a SellOM:", usdtAllowance / 1e6, "USDT");

        // 4. Calcular ejemplo de compra
        const omToBuy = ethers.utils.parseEther("0.1"); // 0.1 OM
        const usdtRequired = (omToBuy.mul(pricePerOM)).div(ethers.BigNumber.from(10).pow(12));
        console.log("\n🧮 Simulación de compra de 0.1 OM:");
        console.log("- USDT necesario:", usdtRequired / 1e6, "USDT");
        
        // 5. Verificar si tenemos suficiente
        const canBuy = myUSDTBalance.gte(usdtRequired) && usdtAllowance.gte(usdtRequired);
        console.log("\n✅ Estado para compra:");
        console.log("- Balance suficiente:", myUSDTBalance.gte(usdtRequired) ? "Sí" : "No");
        console.log("- Allowance suficiente:", usdtAllowance.gte(usdtRequired) ? "Sí" : "No");
        
        if (!canBuy) {
            console.log("\n❌ No se puede comprar porque:");
            if (myUSDTBalance.lt(usdtRequired)) {
                console.log("- Necesitas", usdtRequired / 1e6, "USDT pero tienes", myUSDTBalance / 1e6);
            }
            if (usdtAllowance.lt(usdtRequired)) {
                console.log("- Necesitas aprobar al menos", usdtRequired / 1e6, "USDT");
            }
        } else {
            console.log("\n✨ Todo listo para comprar!");
        }

    } catch (error) {
        console.error("❌ Error:", error.message);
    }
}

// Para usar en la consola de Remix:
console.log("🚀 Script de verificación cargado!");
console.log("Ejecuta verifyBalances() para ver el estado");