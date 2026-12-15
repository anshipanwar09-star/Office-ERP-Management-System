/**
 * Migration script to update existing clients to new schema structure
 * Run this script to migrate existing client data to the new schema format
 */

const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

async function migrateClients() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/erpdb";
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const Client = require("../models/client.model");

    // Find all clients
    const clients = await Client.find({});
    console.log(`Found ${clients.length} clients to migrate`);

    let migratedCount = 0;
    let skippedCount = 0;

    for (const client of clients) {
      try {
        // Check if client already has the new schema structure
        if (client.clientName && client.contactPerson && client.contactPerson.email) {
          console.log(`Skipping client ${client.clientId} - already migrated`);
          skippedCount++;
          continue;
        }

        // Migrate old schema to new schema
        const updateData = {
          clientName: client.clientName || client.companyName || "Unknown",
          companyName: client.companyName || "Unknown",
          industry: client.industry || "",
          website: client.website || "",
          clientLogo: client.clientLogo || "",
          contactPerson: {
            name: client.contactPerson?.name || "Unknown",
            email: client.contactPerson?.email || "",
            phone: client.contactPerson?.phone || "",
            designation: client.contactPerson?.designation || ""
          },
          address: {
            country: client.address?.country || "",
            state: client.address?.state || "",
            city: client.address?.city || "",
            fullAddress: client.address?.fullAddress || client.address?.street || ""
          },
          projectDetails: {
            projectName: "",
            assignedProjectManager: null,
            teamSize: 0,
            contractStartDate: null,
            contractEndDate: null
          },
          status: client.status || "Active",
          priority: "Medium",
          paymentStatus: "Pending",
          notes: client.notes || ""
        };

        await Client.findByIdAndUpdate(client._id, updateData);
        console.log(`Migrated client ${client.clientId}`);
        migratedCount++;
      } catch (error) {
        console.error(`Error migrating client ${client.clientId}:`, error);
      }
    }

    console.log(`Migration completed. Migrated: ${migratedCount}, Skipped: ${skippedCount}`);
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrateClients();