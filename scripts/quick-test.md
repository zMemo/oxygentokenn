# 🚀 Quick Test Script for Remix

## Copy-paste these commands in order:

### 1. Create Project
```javascript
// In ProjectFactory
createProject("SELVA2025", "100000000000000000000", 1000, 500, 200000000)
```

### 2. Get Project Info
```javascript
// In ProjectFactory
getProject("SELVA2025")
// Copy the addresses: omToken, generateOC, stakeContract, sellOM
```

### 3. Setup OM Sales
```javascript
// In ProjectOMToken (use address from step 2)
approve("0xD7ACd2a9FD159E69Bb102A1ca21C9a3e3A5F771B", "20000000000000000000")

// In ProjectFactory
addOMToProjectSale("SELVA2025", "20000000000000000000")
```

### 4. Buy OM (as user)
```javascript
// In MockUSDT
mint("0x5B38Da6a701c568545dCfcB03FcB875f56beddC4", "10000000000")

// In MockUSDT
approve("SELLOM_ADDRESS", "2000000000")

// In SellOM
buyOM("10000000000000000000")
```

### 5. Stake OM
```javascript
// In ProjectOMToken
approve("STAKE_ADDRESS", "5000000000000000000")

// In Stake
stake("5000000000000000000")
```

### 6. Generate OC
```javascript
// In ProjectFactory
generateOCForProject("SELVA2025")
```

### 7. Claim Rewards
```javascript
// In Stake
claimOC()
```

### 8. Mint NFT
```javascript
// In OCToken (Global)
approve("NFT_ADDRESS", "1000000000000000000000")

// In NFT
burnAndMintCertificate("1000000000000000000000")
```

### 9. Sell OC
```javascript
// In OCToken (Global)
approve("BUYBACK_ADDRESS", "500000000000000000000")

// In BuybackOC
sellOC("500000000000000000000")
```

### 10. Check Final Balances
```javascript
// Check all balances in respective contracts:
// - ProjectOMToken.balanceOf(your_address)
// - OCToken.balanceOf(your_address)  
// - MockUSDT.balanceOf(your_address)
// - NFT.balanceOf(your_address)
// - Stake.getStakedBalance(your_address)
```

## 🎯 Replace Addresses:
- `SELLOM_ADDRESS`: Address from getProject()[4]
- `STAKE_ADDRESS`: Address from getProject()[3]  
- `NFT_ADDRESS`: Your deployed NFT address
- `BUYBACK_ADDRESS`: Your global buyback address