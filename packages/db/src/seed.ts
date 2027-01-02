import { client, db } from "./client.js";
import { bkls, products } from "./schema.js";

async function seed() {
  await db
    .insert(bkls)
    .values([
      { code: "B-001", name: "Toko Maju", phone: "0812-1000-0001" },
      { code: "B-002", name: "Bengkel Jaya", phone: "0812-1000-0002" },
      { code: "B-003", name: "Toko Sejahtera", phone: "0812-1000-0003" },
    ])
    .onConflictDoNothing();

  await db
    .insert(products)
    .values([
      {
        code: "OLI-800",
        name: "Oli Mesin 800ml",
        aliases: ["oli 800", "oli mesin"],
        supportedUnits: ["PCS", "DUS"],
        compatibleMotors: ["Supra X 125", "Vario 125", "Beat"],
      },
      {
        code: "BSI-NGK",
        name: "Busi NGK",
        aliases: ["busi"],
        supportedUnits: ["PCS", "DUS"],
        compatibleMotors: ["Supra X 125", "Vario 125", "Beat", "NMAX"],
      },
      {
        code: "RAN-428H",
        name: "Rantai SSS 428H",
        aliases: ["rantai 428", "rantai sss"],
        supportedUnits: ["PCS", "DUS"],
        compatibleMotors: ["Supra X 125", "Beat"],
      },
      {
        code: "KMP-REM-D",
        name: "Kampas Rem Depan",
        aliases: ["kampas rem"],
        supportedUnits: ["PCS", "DUS"],
        compatibleMotors: ["Supra X 125", "Vario 125", "Beat", "NMAX"],
      },
      {
        code: "FLT-UDR",
        name: "Filter Udara",
        aliases: ["filter"],
        supportedUnits: ["PCS"],
        compatibleMotors: ["Supra X 125", "Vario 125"],
      },
      {
        code: "GIR-14T",
        name: "Gir Depan 14T",
        aliases: ["gir depan"],
        supportedUnits: ["PCS"],
        compatibleMotors: ["Supra X 125", "Beat"],
      },
      {
        code: "KRB-JUPZ",
        name: "Karburator Kagawa Jupz",
        aliases: ["karbu kagawa jupz", "kagawa jupz"],
        supportedUnits: ["DUS", "PCS"],
        compatibleMotors: ["Supra X 125"],
      },
    ])
    .onConflictDoNothing();

  console.log("Seed selesai: BKL dan master barang contoh sudah tersedia.");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void client.end();
  });
