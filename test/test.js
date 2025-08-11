const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OCToken", function () {
  let OCToken;
  let ocToken;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const OCTokenContract = await ethers.getContractFactory("OCToken");
    ocToken = await OCTokenContract.deploy(1000);
    await ocToken.deployed();
  });

  it("Should assign the total supply of tokens to the owner", async function () {
    const ownerBalance = await ocToken.balanceOf(owner.address);
    expect(await ocToken.totalSupply()).to.equal(ownerBalance);
  });

  it("Should transfer tokens between accounts", async function () {
    await ocToken.transfer(addr1.address, 50);
    const addr1Balance = await ocToken.balanceOf(addr1.address);
    expect(addr1Balance).to.equal(50);

    await ocToken.connect(addr1).transfer(addr2.address, 50);
    const addr2Balance = await ocToken.balanceOf(addr2.address);
    expect(addr2Balance).to.equal(50);
  });
});

describe("OMToken", function () {
  let OMToken;
  let omToken;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const OMTokenContract = await ethers.getContractFactory("OMToken");
    omToken = await OMTokenContract.deploy(1000);
    await omToken.deployed();
  });

  it("Should assign the total supply of tokens to the owner", async function () {
    const ownerBalance = await omToken.balanceOf(owner.address);
    expect(await omToken.totalSupply()).to.equal(ownerBalance);
  });

  it("Should transfer tokens between accounts", async function () {
    await omToken.transfer(addr1.address, 50);
    const addr1Balance = await omToken.balanceOf(addr1.address);
    expect(addr1Balance).to.equal(50);

    await omToken.connect(addr1).transfer(addr2.address, 50);
    const addr2Balance = await omToken.balanceOf(addr2.address);
    expect(addr2Balance).to.equal(50);
  });
});

describe("SecureManager", function () {
  let SecureManager;
  let secureManager;
  let OMToken;
  let omToken;
  let OCToken;
  let ocToken;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const OMTokenContract = await ethers.getContractFactory("OMToken");
    omToken = await OMTokenContract.deploy(1000);
    await omToken.deployed();

    const OCTokenContract = await ethers.getContractFactory("OCToken");
    ocToken = await OCTokenContract.deploy(1000);
    await ocToken.deployed();

    const SecureManagerContract = await ethers.getContractFactory("SecureManager");
    secureManager = await SecureManagerContract.deploy(omToken.address, ocToken.address, [addr1.address], 1);
    await secureManager.deployed();
  });

  it("Should request and execute a withdrawal", async function () {
    await omToken.transfer(secureManager.address, 100);
    await ocToken.transfer(secureManager.address, 100);

    await secureManager.requestWithdrawal(owner.address, 50, 50);
    await secureManager.connect(addr1).approveWithdrawal();
    await secureManager.executeWithdrawal();

    const ownerOMBalance = await omToken.balanceOf(owner.address);
    const ownerOCBalance = await ocToken.balanceOf(owner.address);

    expect(ownerOMBalance).to.equal(50);
    expect(ownerOCBalance).to.equal(50);
  });
});