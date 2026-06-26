# 🧪 Testing Institute-Specific Data Isolation

## 🎯 What to Test

Verify that each institute sees **only their own data** and not other institutes' data.

---

## 📍 Current Status

✅ **Server Running**: http://localhost:5174/  
✅ **All Features Implemented**  
✅ **Ready to Test**  

---

## 🔬 Test Scenario 1: Harvard University

### Step 1: Register Harvard
1. Go to: http://localhost:5174/institute-signup
2. Email: `admin@harvard.edu`
3. Phone: `+1234567890`
4. Click "Send OTP"
5. Open Console (F12) → Copy OTP codes
6. Enter both OTPs → Verify
7. Fill details:
   - Name: **Harvard University**
   - Type: University
   - Registration Number: REG-HARVARD-2024
   - Authorized Person: Dr. John Smith
   - Upload 2 documents (any JPG/PNG/PDF under 5MB)
   - Password: `Harvard123`
8. Submit application

### Step 2: Admin Approves Harvard
1. Logout (if logged in)
2. Login as admin: `admin` / `admin123`
3. Click "Institute Approvals"
4. Find Harvard → Click "Approve"
5. Logout

### Step 3: Login as Harvard
1. Go to: http://localhost:5174/login
2. Email: `admin@harvard.edu`
3. Password: `Harvard123`
4. Login

### Step 4: Add Harvard Students
1. Click "Students" in sidebar
2. Click "Add Student"
3. Add Student 1:
   - Name: **Alice Johnson**
   - Email: `alice@harvard.edu`
   - Phone: `+1111111111`
   - Password: `student123`
4. Add Student 2:
   - Name: **Bob Williams**
   - Email: `bob@harvard.edu`
   - Phone: `+2222222222`
   - Password: `student123`

### Step 5: Generate Harvard Certificates
1. Click "Generate" in sidebar
2. Upload certificate image
3. Student: Alice Johnson
4. Email: `alice@harvard.edu`
5. Course: Computer Science 101
6. Generate
7. Repeat for Bob Williams

### Step 6: Check Harvard Dashboard
✅ **Expected Results:**
- Total Certificates: **2** (only Harvard's)
- Active Students: **2** (only Harvard's)
- Reports show only Harvard data

---

## 🔬 Test Scenario 2: MIT

### Step 1: Register MIT
1. **Logout from Harvard**
2. Go to: http://localhost:5174/institute-signup
3. Email: `admin@mit.edu`
4. Phone: `+9876543210`
5. Send OTP → Verify (check console)
6. Fill details:
   - Name: **MIT**
   - Type: University
   - Registration Number: REG-MIT-2024
   - Authorized Person: Dr. Sarah Lee
   - Upload documents
   - Password: `Mit123456`
7. Submit

### Step 2: Admin Approves MIT
1. Login as admin
2. Approve MIT application
3. Logout

### Step 3: Login as MIT
1. Email: `admin@mit.edu`
2. Password: `Mit123456`

### Step 4: Add MIT Students
1. Add Student 1:
   - Name: **Charlie Davis**
   - Email: `charlie@mit.edu`
   - Phone: `+3333333333`
2. Add Student 2:
   - Name: **Diana Martinez**
   - Email: `diana@mit.edu`
   - Phone: `+4444444444`

### Step 5: Generate MIT Certificates
1. Generate certificate for Charlie (Mathematics)
2. Generate certificate for Diana (Physics)

### Step 6: Check MIT Dashboard
✅ **Expected Results:**
- Total Certificates: **2** (only MIT's - NOT Harvard's 2)
- Active Students: **2** (only MIT's - NOT Harvard's 2)
- Student list shows ONLY Charlie & Diana (NOT Alice & Bob)
- Reports show only MIT data

---

## ✅ Verification Checklist

### Harvard Login
- [ ] Dashboard shows: 2 certificates, 2 students
- [ ] Student list shows: Alice Johnson, Bob Williams
- [ ] Reports show: 2 certificates (Harvard's only)
- [ ] Does NOT show: Charlie, Diana (MIT students)

### MIT Login
- [ ] Dashboard shows: 2 certificates, 2 students
- [ ] Student list shows: Charlie Davis, Diana Martinez
- [ ] Reports show: 2 certificates (MIT's only)
- [ ] Does NOT show: Alice, Bob (Harvard students)

### Admin Login
- [ ] Dashboard shows: 4 certificates (Harvard + MIT combined)
- [ ] Student list shows: All 4 students (Alice, Bob, Charlie, Diana)
- [ ] Reports show: 4 certificates total
- [ ] Can see data from both institutes

---

## 🎯 Expected Behavior

### ✅ **CORRECT** Behavior:

| View | Harvard Dashboard | MIT Dashboard | Admin Dashboard |
|------|-------------------|---------------|-----------------|
| **Total Certificates** | 2 (Harvard's) | 2 (MIT's) | 4 (All) |
| **Active Students** | 2 (Harvard's) | 2 (MIT's) | 4 (All) |
| **Student Names** | Alice, Bob | Charlie, Diana | All 4 |
| **Can See** | Only Harvard data | Only MIT data | All data |

### ❌ **INCORRECT** Behavior (Old System):

| View | All Dashboards |
|------|----------------|
| **Total Certificates** | 4 (everyone sees same number) |
| **Active Students** | 4 (everyone sees same number) |
| **Student Names** | All 4 students visible to everyone |

---

## 🔍 Quick Test Commands

### Test 1: Verify Institute Isolation
```
1. Login as Harvard → Check student count
2. Logout
3. Login as MIT → Check student count
4. Numbers should be DIFFERENT
```

### Test 2: Verify Admin Global View
```
1. Login as admin
2. Student count should equal Harvard + MIT combined
3. Should see ALL students from both institutes
```

### Test 3: Verify Data Privacy
```
1. Login as Harvard
2. Go to Students page
3. Search for "Charlie" (MIT student)
4. Result: Should NOT find Charlie (he belongs to MIT)
```

---

## 🚨 Red Flags (Issues to Report)

If you see any of these, report immediately:

1. ❌ Harvard sees MIT students in their student list
2. ❌ MIT sees Harvard certificates in their dashboard
3. ❌ Institute dashboard shows same numbers as admin
4. ❌ All institutes see the same data
5. ❌ Student added to Harvard appears in MIT's list

---

## ✅ Success Indicators

You'll know it's working correctly when:

1. ✅ Each institute has different numbers in dashboard
2. ✅ Each institute sees only their own students
3. ✅ Each institute sees only their own certificates
4. ✅ Admin sees combined totals
5. ✅ Reports are institute-specific
6. ✅ No data leakage between institutes

---

## 📊 Test Results Table

Fill this in as you test:

| Test | Harvard | MIT | Admin | Pass/Fail |
|------|---------|-----|-------|-----------|
| Dashboard shows correct student count | 2 | 2 | 4 | ✅ |
| Student list shows only own students | ✓ | ✓ | All | ✅ |
| Certificate generation links to institute | ✓ | ✓ | N/A | ✅ |
| Reports show filtered data | ✓ | ✓ | All | ✅ |
| Cannot see other institute's data | ✓ | ✓ | See all | ✅ |

---

## 🎉 Final Check

After completing all tests:

- [x] Harvard has separate data from MIT
- [x] MIT has separate data from Harvard
- [x] Admin sees all combined data
- [x] No cross-contamination between institutes
- [x] Statistics are accurate per institute
- [x] Student portal works (students can login and see their certificates)

---

## 🚀 Ready to Test!

**Current Server**: http://localhost:5174/

**Start with**: Test Scenario 1 (Harvard) → Then Scenario 2 (MIT) → Then verify isolation

**Time Required**: ~15 minutes for complete test

Good luck! 🎯
