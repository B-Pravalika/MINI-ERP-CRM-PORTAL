import http from "http";

const BASE_URL = "http://localhost:5000/api/v1";

function makeRequest(method: string, path: string, body?: any, headers: Record<string, string> = {}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const reqHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      ...headers,
    };

    const payload = body ? JSON.stringify(body) : null;
    if (payload) {
      reqHeaders["Content-Length"] = Buffer.byteLength(payload).toString();
    }

    const req = http.request(
      url,
      {
        method,
        headers: reqHeaders,
      },
      (res) => {
        let rawData = "";
        res.on("data", (chunk) => (rawData += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(rawData);
            resolve({ status: res.statusCode || 500, body: parsed });
          } catch {
            resolve({ status: res.statusCode || 500, body: rawData });
          }
        });
      }
    );

    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runIntegrationTests() {
  console.log("\n==========================================");
  console.log("    MINI ERP + CRM API INTEGRATION TESTS  ");
  console.log("==========================================\n");

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(` ✓ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(` ✗ [FAIL] ${name}`);
      console.error(`   Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Health Check
  await test("1. Health Check Endpoint", async () => {
    const res = await makeRequest("GET", "/health");
    if (res.status !== 200 || !res.body.success) {
      throw new Error(`Expected 200 success, got ${res.status}: ${JSON.stringify(res.body)}`);
    }
  });

  // 2. Authentication Login
  let authToken = "";
  await test("2. Admin Authentication Login", async () => {
    const res = await makeRequest("POST", "/auth/login", {
      email: "admin@minierp.com",
      password: "Password123!",
    });
    if (res.status !== 200 || !res.body.data?.accessToken) {
      throw new Error(`Login failed with status ${res.status}: ${JSON.stringify(res.body)}`);
    }
    authToken = res.body.data.accessToken;
  });

  const authHeaders = { Authorization: `Bearer ${authToken}` };

  // 3. Fetch Customers List
  await test("3. CRM Customers Endpoint (GET /customers)", async () => {
    const res = await makeRequest("GET", "/customers", null, authHeaders);
    if (res.status !== 200 || !res.body.success) {
      throw new Error(`Failed to fetch customers: ${JSON.stringify(res.body)}`);
    }
    const customers = res.body.data?.customers || res.body.data;
    console.log(`    ↳ Found ${customers.length} customer records in database`);
  });

  // 4. Create New Customer
  await test("4. Create New Customer Record (POST /customers)", async () => {
    const newCustomer = {
      customer_name: "Test Enterprise Corp",
      business_name: "Test Enterprise LLC",
      mobile_number: "+1-555-8888",
      email: `test-${Date.now()}@enterprise.com`,
      gst_number: `GST-TEST-${Math.floor(Math.random() * 10000)}`,
      customer_type: "Wholesale",
      address: "123 Innovation Drive, Silicon Valley, CA",
      credit_limit: 100000,
      status: "Active",
    };
    const res = await makeRequest("POST", "/customers", newCustomer, authHeaders);
    if (res.status !== 201 && res.status !== 200) {
      throw new Error(`Failed to create customer: ${JSON.stringify(res.body)}`);
    }
  });

  // 5. Fetch Products Catalog
  await test("5. Inventory Products Endpoint (GET /products)", async () => {
    const res = await makeRequest("GET", "/products", null, authHeaders);
    if (res.status !== 200 || !res.body.success) {
      throw new Error(`Failed to fetch products: ${JSON.stringify(res.body)}`);
    }
    const products = res.body.data?.products || res.body.data;
    console.log(`    ↳ Found ${products.length} product records in catalog`);
  });

  // 6. Fetch Sales Delivery Challans
  await test("6. Delivery Challans Endpoint (GET /challans)", async () => {
    const res = await makeRequest("GET", "/challans", null, authHeaders);
    if (res.status !== 200 || !res.body.success) {
      throw new Error(`Failed to fetch challans: ${JSON.stringify(res.body)}`);
    }
    const challans = res.body.data?.challans || res.body.data;
    console.log(`    ↳ Found ${challans.length} delivery challan records`);
  });

  console.log("\n==========================================");
  console.log(` Integration Tests Summary: ${passed} Passed, ${failed} Failed`);
  console.log("==========================================\n");

  if (failed > 0) process.exit(1);
}

runIntegrationTests().catch((err) => {
  console.error("Integration test script failed execution:", err);
  process.exit(1);
});
