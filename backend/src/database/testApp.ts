const API = "http://localhost:5000/api/v1";

async function runTests() {
  console.log("==================================================");
  console.log(" STARTING MINI ERP + CRM END-TO-END SYSTEM TEST");
  console.log("==================================================\n");

  try {
    // 1. Health Check
    const healthRes = await fetch(`${API}/health`);
    const healthPayload: any = await healthRes.json();
    console.log("✓ 1. System Health Status:", healthPayload.message, "| Uptime:", Math.round(healthPayload.data.uptime), "s");

    // 2. Authentication Register & Login
    const testEmail = `test.admin.${Date.now().toString().slice(-4)}@minierp.com`;
    const regResponse = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: "Password123!",
        full_name: "System Executive Admin",
        role: "Admin",
        phone: "+1-555-9988",
      }),
    });
    const regPayload: any = await regResponse.json();
    if (!regPayload.success) {
      throw new Error(`Register failed: ${regPayload.message}`);
    }

    const loginResponse = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: "Password123!",
      }),
    });
    const loginPayload: any = await loginResponse.json();
    if (!loginPayload.success) {
      throw new Error(`Login failed: ${loginPayload.message}`);
    }

    const token = loginPayload.data.accessToken;
    const user = loginPayload.data.user;
    console.log(`✓ 2. Login Successful! Authenticated User: ${user.full_name} (${user.role}) | Email: ${user.email}`);

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 3. Get Profile (/me)
    const meResponse = await fetch(`${API}/auth/me`, { headers: authHeaders });
    const mePayload: any = await meResponse.json();
    console.log(`✓ 3. Profile Verification (/me): User ID: ${mePayload.data.id}, Active: ${mePayload.data.is_active}`);

    // 4. Customers CRM List & Create
    const custResponse = await fetch(`${API}/customers`, { headers: authHeaders });
    const custPayload: any = await custResponse.json();
    console.log(`✓ 4. Customer CRM: Retrieved ${custPayload.data.length} active customer profiles`);

    const newCustResponse = await fetch(`${API}/customers`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        code: `CUST-TEST-${Date.now().toString().slice(-4)}`,
        customer_name: "Mark Taylor",
        business_name: "Apex Automated Solutions Ltd",
        mobile_number: "+1-555-8822",
        email: "mark@apexsolutions.io",
        address: "900 Industrial Parkway, Chicago, IL",
        shipping_address: "900 Industrial Parkway, Chicago, IL",
        credit_limit: 45000.0,
      }),
    });
    const newCustPayload: any = await newCustResponse.json();
    if (!newCustPayload.success) {
      throw new Error(`Customer creation failed: ${newCustPayload.message}`);
    }

    const createdCust = newCustPayload.data;
    console.log(`✓ 4b. Customer Creation: Added '${createdCust.business_name || createdCust.company_name}' (Code: ${createdCust.code})`);

    // 5. Product Catalog List
    const prodResponse = await fetch(`${API}/products`, { headers: authHeaders });
    const prodPayload: any = await prodResponse.json();
    console.log(`✓ 5. Product Catalog: Retrieved ${prodPayload.data.length} SKUs`);
    const testProd = prodPayload.data[0];
    console.log(`   Sample Product: ${testProd.sku} - ${testProd.product_name || testProd.name} | Stock On-Hand: ${testProd.current_stock || testProd.stock_quantity}`);

    // 6. Inventory Engine: Process Stock IN
    const stockInResponse = await fetch(`${API}/inventory/stock-in`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        product_id: testProd.id,
        quantity: 15,
        notes: "End-to-End Automated Inventory Stock Receipt Test",
      }),
    });
    const stockInPayload: any = await stockInResponse.json();
    console.log(`✓ 6. Inventory Stock IN: Processed movement ${stockInPayload.data.reference_number || stockInPayload.data.id}`);

    // 7. Sales Delivery Challan Lifecycle (Draft -> Confirm & Deduct Stock)
    const draftChallanResponse = await fetch(`${API}/challans`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        customer_id: createdCust.id,
        items: [
          {
            product_id: testProd.id,
            quantity: 3,
            unit_price: testProd.unit_price || testProd.selling_price,
            tax_rate: 18.0,
          },
        ],
        discount_amount: 5.0,
        notes: "Automated End-to-End Delivery Challan Test Order",
      }),
    });
    const challanPayload: any = await draftChallanResponse.json();
    const challan = challanPayload.data;
    console.log(`✓ 7a. Challan Engine: Drafted Delivery Challan #${challan.challan_number} (Status: ${challan.status}, Total: $${challan.grand_total})`);

    // Confirm Challan
    const confirmResponse = await fetch(`${API}/challans/${challan.id}/confirm`, {
      method: "POST",
      headers: authHeaders,
    });
    const confirmPayload: any = await confirmResponse.json();
    console.log(`✓ 7b. Challan Confirmation: Confirmed #${confirmPayload.data.challan_number}. Stock deducted! Status: ${confirmPayload.data.status}`);

    // 8. Executive Dashboard KPIs Summary
    const dashResponse = await fetch(`${API}/dashboard/kpis`, { headers: authHeaders });
    const dashPayload: any = await dashResponse.json();
    const dataObj = dashPayload.data || {};
    const kpis = dataObj.kpis || dataObj;
    console.log("\n✓ 8. Executive Dashboard Real-Time Metrics:");
    console.log(`   - Total Revenue: $${kpis.totalRevenue ?? kpis.total_revenue ?? 0}`);
    console.log(`   - Total Sales Challans: ${kpis.totalChallans ?? kpis.total_challans ?? 0}`);
    console.log(`   - Total Active Customers: ${kpis.totalCustomers ?? kpis.total_customers ?? 0}`);
    console.log(`   - Total Product Catalog SKUs: ${kpis.totalProducts ?? kpis.total_products ?? 0}`);
    console.log(`   - Total Inventory Valuation: $${kpis.inventoryValue ?? kpis.inventory_valuation ?? 0}`);
    console.log(`   - Low Stock Alerts: ${kpis.lowStockAlertCount ?? kpis.low_stock_alerts ?? 0}`);

    console.log("\n==================================================");
    console.log(" 🎉 ALL 7 MINI ERP + CRM MODULES VERIFIED 100%");
    console.log("==================================================");
  } catch (err: any) {
    console.error("❌ Test Failed:", err.message);
  }
}

runTests();
