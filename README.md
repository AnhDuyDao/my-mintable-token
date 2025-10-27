# 💎 My Mintable AirDrop Token

## _(Upgradeable • ERC20 • Merkle Proof • UUPS Proxy)_

A Solidity smart contract project implementing a **UUPS-upgradeable airdrop system** using **Merkle Proof** verification and **role-based access control**.

This project includes:

- 💰 An ERC20 token (`MyMintableToken`)
- 💧 An upgradable airdrop contract (`AirDrop`)
- 🧩 Merkle tree verification for secure claiming
- 🧑‍💻 Access control with admin, root setter, and upgrader roles
- 🔄 UUPS upgrade mechanism demonstrated with `AirDropV2`

---

## 🛠️ Tech Stack

| Layer             | Technology                 |
| ----------------- | -------------------------- |
| 💻 Smart Contract | Solidity `^0.8.x`          |
| 🧪 Framework      | Hardhat + TypeScript       |
| ⚙️ Upgrade System | OpenZeppelin UUPS          |
| 🌳 Merkle Tree    | OpenZeppelin `MerkleProof` |
| 🧾 Testing        | Mocha + Chai               |
| ⛽ Gas Analysis   | hardhat-gas-reporter       |

---

## 🌐 Deployed Contracts (Sepolia Testnet)

You can view and verify the smart contracts directly on Etherscan:

| Contract                           | Address                                      | Link                                                                                                      |
| ---------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 💧 **AirDrop Proxy**               | `0x62d2d9575821C576Cea7c6976619e30147CEF60F` | [View on Etherscan](https://sepolia.etherscan.io/address/0x62d2d9575821C576Cea7c6976619e30147CEF60F#code) |
| 🧩 **AirDrop Implementation (V1)** | `0x17cB996FA45704e983D5E70cCda3F823BC932e7A` | [View on Etherscan](https://sepolia.etherscan.io/address/0x17cB996FA45704e983D5E70cCda3F823BC932e7A#code) |
| 🪙 **MyMintableToken**             | `0x9ffD62ea8ecE51b0Ad826B980F7E014517D71565` | [View on Etherscan](https://sepolia.etherscan.io/address/0x9ffD62ea8ecE51b0Ad826B980F7E014517D71565#code) |

### 🧠 How to Interact

You can interact directly from Etherscan using **“Write Contract”** and **“Read Contract”** tabs —  
no need for Hardhat or scripts, just connect with **MetaMask (Sepolia Testnet)**.

Try functions like:

- `updateMerkleRoot`
- `claim`
- `balanceOf`
- `getVersion` (after upgrade)

---

## 📦 Token Overview

| Property      | Value                                                                       |
| ------------- | --------------------------------------------------------------------------- |
| **Name**      | `MyMintableToken`                                                           |
| **Symbol**    | `MMT`                                                                       |
| **Decimals**  | `18`                                                                        |
| **Roles**     | `DEFAULT_ADMIN_ROLE`, `MINTER_ROLE`                                         |
| **Functions** | `mint()`, `burn()`, `burnFrom()`, `grantMinterRole()`, `revokeMinterRole()` |

Example:

```solidity
token.mint(user, 100 * 10**18); // Mint 100 tokens
token.burn(50 * 10**18);        // Burn 50 tokens
```

---

## 📦 AirDrop Overview

| Feature                | Description                 |
| ---------------------- | --------------------------- |
| **Type**               | UUPS Upgradeable Contract   |
| **Verification**       | Merkle Proof                |
| **Claim Restrictions** | One-time per user           |
| **Admin Controls**     | Toggle airdrop, update root |
| **Upgradeable To**     | `AirDropV2`                 |

💡 Each user’s claim is verified with:

```solidity
bytes32 leaf = keccak256(abi.encodePacked(msg.sender, amount));
require(MerkleProof.verify(proof, merkleRoot, leaf), "Invalid proof");
```

---

## 📁 Project Structure

```
.
├── contracts/
│   ├── MyMintableToken.sol           # ERC20 + AccessControl token
│   ├── AirDrop.sol                   # Main upgradeable airdrop contract (UUPS)
│   └── AirDropV2.sol                 # Example upgraded version (adds getVersion)
│
├── data/
│   └── abi/                          # Extracted ABI files for frontend or SDK
│
├── deploy/
│   ├── 00_deploy_MyMintableToken.ts  # Script to deploy MyMintableToken
│   └── 01_deploy_AirDrop.ts          # Script to deploy AirDrop (UUPS)
│
├── deployments/                      # Auto-saved deployment info (hardhat-deploy plugin)
│
├── scripts/
│   ├── Merkle/
│   │   ├── whitelist.json            # List of airdrop addresses + amounts
│   │   ├── proof.json                # Generated proofs for each address
│   │   └── root.json                 # Stored Merkle root
│   ├── exportMerkleTree.ts           # Export merkle data to JSON
│   ├── generateMerkleTree.ts         # Script to generate Merkle root/proof
│   └── interactAirDrop.ts            # Script to interact with AirDrop contract
│
├── test/
│   ├── MyMintableToken.test.ts       # Unit tests for token contract
│   └── AirDrop.test.ts               # Unit tests for airdrop (AAA pattern)
│
├── typechain                         # Auto-generated TypeScript types
│
├── .env_example                      # Example for .env (safe to commit)
│
├── hardhat.config.ts                 # Hardhat configuration
├── package.json
├── tsconfig.json
├── yarn.lock
└── README.md
```

---

## ⚙️ Setup env

Create .env file based on .env_example

Must set up in order to run

---

## ⚙️ Setup Instructions

### 1️⃣ Install dependencies

```bash
yarn install
```

### 2️⃣ Compile smart contracts

```bash
npx hardhat compile
```

This generates:

- ABI and bytecode in artifacts/
- TypeScript types in typechain/

### 3️⃣ Run tests

```bash
npx hardhat test
```

### 4️⃣ (Optional) Run local Hardhat network

```bash
npx hardhat node
```

### 5️⃣ Deploy contracts to localhost

```bash
npx hardhat deploy --network localhost
```

---

## 🌳 Generate Merkle Tree Data

To generate the Merkle root and proofs for your whitelist:

Input files will appear in scripts/Merkle/

- whitelist.json

```json
[
  { "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "amount": "100" },
  { "address": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "amount": "100" },
  { "address": "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "amount": "100" },
  { "address": "0x90F79bf6EB2c4f870365E785982E1f101E93b906", "amount": "100" },
  { "address": "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", "amount": "100" }
]
```

Run scripts/generateMerkleTree.ts

```bash
npx hardhat run scripts/generateMerkleTree.ts
```

Then run scripts/exportMerkleTree.ts

```bash
npx hardhat run scripts/exportMerkleTree.ts
```

Output files will appear in scripts/Merkle/:

- root.json

- proof.json

---

## 💧 Interact with AirDrop

After deployment, you can simulate claiming tokens:

```bash
npx hardhat run scripts/interactAirDrop.ts --network localhost
```

Example operations:

- Claim tokens with a valid Merkle proof

- Check remaining claimable addresses

- Toggle the airdrop active status

## 🧰 Scripts Quick Reference

| Command                                         | Description            |
| ----------------------------------------------- | ---------------------- |
| `npx hardhat compile`                           | Compile all contracts  |
| `npx hardhat test`                              | Run all test cases     |
| `npx hardhat node`                              | Start local blockchain |
| `npx hardhat deploy --network localhost`        | Deploy all contracts   |
| `npx hardhat run scripts/generateMerkleTree.ts` | Generate Merkle data   |
| `npx hardhat run scripts/interactAirDrop.ts`    | Interact with airdrop  |
