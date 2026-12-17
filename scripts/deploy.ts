import hre from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
  const MedicalRecordsSystem = await hre.ethers.getContractFactory(
    "MedicalRecordsSystem"
  );

  const contract = await MedicalRecordsSystem.deploy();

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();

  console.log("MedicalRecordsSystem deployed to:", contractAddress);

  const artifact = await hre.artifacts.readArtifact("MedicalRecordsSystem");

  const contractsDir = path.join(process.cwd(), "public", "contracts");

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(contractsDir, "MedicalRecords.abi.json"),
    JSON.stringify(artifact.abi, null, 2)
  );

  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify({ address: contractAddress }, null, 2)
  );

  console.log("ABI saved to public/contracts/MedicalRecords.abi.json");
  console.log("Address saved to public/contracts/contract-address.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});