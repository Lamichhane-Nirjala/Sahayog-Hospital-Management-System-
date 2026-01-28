# 🧪 TESTING QUICK REFERENCE CARD

Print this or bookmark it for quick access to test commands.

---

## 🚀 QUICK START (Copy & Paste)

```bash
cd backend
npm install --save-dev jest supertest
npm test
```

---

## 📋 ALL TEST COMMANDS

| Command | Purpose | Runtime |
|---------|---------|---------|
| `npm test` | Run all 106 tests | ~30s |
| `npm run test:auth` | Run 15 authentication tests | ~8s |
| `npm run test:profile` | Run 18 profile tests | ~8s |
| `npm run test:payment` | Run 28 payment tests (CRITICAL) | ~10s |
| `npm run test:admin` | Run 18 admin tests | ~8s |
| `npm run test:watch` | Run tests on file change | continuous |
| `npm run test:coverage` | Generate coverage report | ~35s |

---

## 🎯 CRITICAL TESTS (Must Pass!)

```bash
# Test payment status is PAID not PENDING
npm run test:payment

# Test report form validation bug is fixed
npm run test:admin
```

**Expected Result:** ✅ All tests PASS

---

## 🔍 DEBUGGING COMMANDS

```bash
# Run with verbose output
npm test -- --verbose

# Run single test file
npm test testing/integration/payment.integration.test.js

# Run tests matching a pattern
npm test -- -t "transaction"

# Run tests and exit immediately
npm test -- --forceExit
```

---

## 📊 COVERAGE COMMANDS

```bash
# Generate coverage report
npm run test:coverage

# View coverage in browser (if HTML report generated)
open coverage/lcov-report/index.html

# Check coverage for specific file
npm test -- --coverage --collectCoverageFrom="src/services/transactionService.js"
```

---

## ✅ TEST MODULES AT A GLANCE

### 🔐 Authentication (15 tests)
```bash
npm run test:auth
```
Tests: Registration, Login, JWT, Role-based access

### 👤 User Profile (18 tests)
```bash
npm run test:profile
```
Tests: View, Update, Delete, Social media fields, Permissions

### 💳 Payments (28 tests) ⭐ CRITICAL
```bash
npm run test:payment
```
Tests: Appointments, Cabins, Ambulances, Status updates, User-Admin sync

### 📊 Admin & Reports (18 tests)
```bash
npm run test:admin
```
Tests: Dashboard, Requests, Report submission, Validation fixes

---

## 🐛 TROUBLESHOOTING

### Problem: "Cannot find module jest"
**Solution:**
```bash
npm install --save-dev jest supertest
```

### Problem: "Database connection refused"
**Solution:** Start PostgreSQL
```bash
# Windows: Use Services or
pg_ctl -D "C:\Program Files\PostgreSQL\14\data" start

# Linux:
sudo service postgresql start
```

### Problem: "Test timeout"
**Solution:** Increase timeout in `jest.config.js`
```javascript
module.exports = {
  testTimeout: 30000  // 30 seconds
};
```

### Problem: "Tests failing after code changes"
**Solution:** Rebuild and run again
```bash
npm run build
npm test
```

---

## 📈 WHAT TO EXPECT

### ✅ All Passing (Good!)
```
Test Suites: 4 passed, 4 total
Tests:       106 passed, 106 total
```

### ⚠️ Some Failing (Bug!)
```
FAIL testing/integration/payment.integration.test.js
  ✗ Transaction should NOT have hardcoded PENDING status
```
Check the test file to understand what failed.

---

## 🎓 TEST STRUCTURE

Each test follows this pattern:

```javascript
test('✅ Should do something', async () => {
  // 1. Setup
  const response = await request(app)
    .post('/api/endpoint')
    .set('Authorization', `Bearer ${token}`)
    .send(data);

  // 2. Assert
  expect(response.status).toBe(200);
  
  // 3. Verify
  console.log('✅ Test passed');
});
```

---

## 🔐 KEY TEST SCENARIOS

### Payment Status Bug (CRITICAL)
```javascript
// BEFORE: ❌ Status hardcoded as 'pending'
// AFTER:  ✅ Status correctly set to 'paid'

test('Transaction should NOT have hardcoded PENDING status', () => {
  expect(transaction.status).toBe('paid');  // NOT 'pending'
});
```

### Report Form Bug (CRITICAL)
```javascript
// BEFORE: ❌ Form rejects despite all fields filled
// AFTER:  ✅ Form accepts when all fields filled

test('CRITICAL: Report with filled form should NOT show validation error', () => {
  // Submit completely filled form
  expect(response.status).toBe(201);  // Success!
});
```

### User-Admin Consistency (CRITICAL)
```javascript
// BEFORE: ❌ User sees PAID, admin sees PENDING
// AFTER:  ✅ Both see same status

test('Transaction status should be same for user and admin', () => {
  expect(userTxn.status).toBe(adminTxn.status);
});
```

---

## 📚 DOCUMENTATION LINKS

| Document | For |
|----------|-----|
| [INDEX.md](./INDEX.md) | Quick navigation |
| [README.md](./README.md) | Detailed documentation |
| [TESTING_SUMMARY.md](./TESTING_SUMMARY.md) | Comprehensive overview |
| This file | Quick reference |

---

## 💡 PRO TIPS

1. **Before Committing:**
   ```bash
   npm run test:payment  # Test critical features
   npm test             # Test everything
   ```

2. **While Developing:**
   ```bash
   npm run test:watch   # Auto-rerun tests
   ```

3. **Before Pushing:**
   ```bash
   npm run test:coverage  # Check coverage
   npm test -- --verbose  # Detailed output
   ```

4. **In CI/CD Pipeline:**
   ```bash
   npm test -- --coverage --forceExit
   ```

---

## 🎯 COMMON PATTERNS

### Testing an API Endpoint
```javascript
const response = await request(app)
  .post('/api/endpoint')
  .set('Authorization', `Bearer ${token}`)
  .send({ field: 'value' });

expect(response.status).toBe(200);
expect(response.body.data).toBeDefined();
```

### Testing Validation
```javascript
const response = await request(app)
  .post('/api/endpoint')
  .send({ field: '' });  // Empty field

expect(response.status).toBe(400);  // Should fail
```

### Testing Authorization
```javascript
const response = await request(app)
  .get('/api/admin/endpoint')
  .set('Authorization', `Bearer ${userToken}`);  // Regular user

expect(response.status).toBe(403);  // Access denied
```

---

## 🚨 MUST-PASS TESTS

Mark these in your checklist:

- [ ] `npm run test:payment` - All 28 tests pass
- [ ] `npm run test:admin` - All 18 tests pass  
- [ ] `npm test` - All 106 tests pass
- [ ] Coverage >= 80%

---

## 📞 QUICK HELP

**Q: How do I run only one test?**
```bash
npm test -- -t "test name"
```

**Q: How do I see which tests failed?**
```bash
npm test -- --verbose
```

**Q: How do I update the tests?**
Edit files in `testing/integration/`

**Q: How do I add new tests?**
1. Create new file in `testing/integration/`
2. Import setup from `testing/config/setup.js`
3. Follow existing test patterns
4. Run: `npm test`

---

## ✨ SUCCESS CHECKLIST

- [ ] Database is running
- [ ] `npm install` is complete
- [ ] Jest and Supertest installed
- [ ] Can run `npm test` without errors
- [ ] All 106 tests passing
- [ ] Critical tests passing:
  - [ ] Payment status is PAID
  - [ ] Report form validation works
  - [ ] User-Admin data consistent

---

**Bookmark This:** `backend/testing/QUICK_REFERENCE.md`
**Updated:** January 30, 2026
**Test Suite:** v1.0.0 ✅
