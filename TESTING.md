# Testing Guide for Pterodactyl Discord Bot

This document outlines how to test all features of the Pterodactyl Discord Bot.

## Prerequisites for Testing

1. **Discord Bot Setup**
   - Bot token configured in `.env`
   - Bot invited to a test Discord server
   - Bot has proper permissions (Send Messages, Use Slash Commands, Embed Links)

2. **Pterodactyl Panel Setup**
   - Panel URL configured in `.env`
   - Application API key configured in `.env`
   - At least one node available
   - At least one location configured
   - At least one egg/nest available

3. **Role Configuration (Optional)**
   - If testing role restrictions, configure `ALLOWED_ROLE_IDS` in `.env`
   - Ensure test user has the required role

## Testing Checklist

### ✅ Bot Startup Tests

1. **Start the bot**
   ```bash
   node index.js
   ```

2. **Verify startup messages**
   - [ ] Bot logs in successfully
   - [ ] Commands are registered
   - [ ] Configuration is displayed
   - [ ] No error messages appear

3. **Check Discord**
   - [ ] Bot shows as online
   - [ ] Slash commands appear when typing `/`

### ✅ Plan Management Tests

#### Test 1: Create a Plan
```
/makeplan name:2gb ram:2048 disk:10240 cpu:300
```

**Expected Result:**
- [ ] Success embed appears
- [ ] Plan details are displayed correctly
- [ ] Plan is saved to database

#### Test 2: Create Multiple Plans
```
/makeplan name:4gb ram:4096 disk:20480 cpu:400
/makeplan name:8gb ram:8192 disk:40960 cpu:600
```

**Expected Result:**
- [ ] All plans created successfully
- [ ] Each plan has unique name

#### Test 3: List Plans
```
/listplans
```

**Expected Result:**
- [ ] All created plans are displayed
- [ ] Plan details are correct (RAM, disk, CPU)
- [ ] Embed is properly formatted

#### Test 4: Create Duplicate Plan (Error Test)
```
/makeplan name:2gb ram:1024 disk:5120 cpu:200
```

**Expected Result:**
- [ ] Error message: "Plan already exists"
- [ ] Original plan remains unchanged

#### Test 5: Delete a Plan
```
/deleteplan name:2gb
```

**Expected Result:**
- [ ] Success message appears
- [ ] Plan is removed from database
- [ ] `/listplans` no longer shows the deleted plan

#### Test 6: Delete Non-existent Plan (Error Test)
```
/deleteplan name:nonexistent
```

**Expected Result:**
- [ ] Error message: "Plan not found"

### ✅ User Management Tests

#### Test 7: Create a User
```
/createuser email:test@example.com username:testuser firstname:Test lastname:User
```

**Expected Result:**
- [ ] Success embed appears
- [ ] User ID is displayed
- [ ] User details are correct
- [ ] User appears in Pterodactyl panel

#### Test 8: List Users
```
/listusers
```

**Expected Result:**
- [ ] All users are displayed
- [ ] Pagination info is shown
- [ ] User details are correct

#### Test 9: List Users with Pagination
```
/listusers page:2
```

**Expected Result:**
- [ ] Second page of users is displayed
- [ ] Page number is shown correctly

#### Test 10: Delete a User
```
/deleteuser userid:1
```

**Expected Result:**
- [ ] Success message appears
- [ ] User is removed from Pterodactyl panel
- [ ] `/listusers` no longer shows the deleted user

#### Test 11: Delete Non-existent User (Error Test)
```
/deleteuser userid:99999
```

**Expected Result:**
- [ ] Error message appears
- [ ] Error details are displayed

### ✅ Server Management Tests

#### Test 12: List Nodes
```
/listnodes
```

**Expected Result:**
- [ ] All nodes are displayed
- [ ] Node details are correct (name, FQDN, resources)

#### Test 13: Create Server with Plan Selection
```
/createserver name:TestServer1 userid:1
```

**Expected Result:**
- [ ] Plan selection dropdown appears
- [ ] All plans are listed in dropdown
- [ ] Plan descriptions show RAM/disk/CPU

**After selecting a plan:**
- [ ] Server creation starts
- [ ] Success embed appears
- [ ] Server details are correct
- [ ] Server appears in Pterodactyl panel

#### Test 14: Create Server with Specific Plan
```
/createserver name:TestServer2 userid:1 plan:4gb
```

**Expected Result:**
- [ ] Server is created immediately (no dropdown)
- [ ] Server uses plan specifications
- [ ] Success embed appears
- [ ] Server appears in Pterodactyl panel

#### Test 15: Create Server with Custom Resources
```
/createserver name:TestServer3 userid:1 ram:1024 disk:5120 cpu:200
```

**Expected Result:**
- [ ] Server is created with custom specs
- [ ] No plan selection dropdown
- [ ] Success embed shows correct resources

#### Test 16: Create Server with Plan Override
```
/createserver name:TestServer4 userid:1 plan:4gb ram:8192
```

**Expected Result:**
- [ ] Server uses plan's disk and CPU
- [ ] Server uses custom RAM (8192 MB)
- [ ] Success embed shows mixed specifications

#### Test 17: List Servers
```
/listservers
```

**Expected Result:**
- [ ] All servers are displayed
- [ ] Server details are correct
- [ ] Pagination info is shown

#### Test 18: Delete a Server
```
/deleteserver serverid:1
```

**Expected Result:**
- [ ] Success message appears
- [ ] Server is removed from Pterodactyl panel
- [ ] `/listservers` no longer shows the deleted server

#### Test 19: Create Server with Invalid User (Error Test)
```
/createserver name:FailServer userid:99999 plan:4gb
```

**Expected Result:**
- [ ] Error message appears
- [ ] Error details explain the issue

#### Test 20: Create Server with Non-existent Plan (Error Test)
```
/createserver name:FailServer userid:1 plan:nonexistent
```

**Expected Result:**
- [ ] Error message: "Plan not found"
- [ ] Suggestion to use `/listplans`

### ✅ Permission Tests

#### Test 21: Command with Allowed Role
**Setup:** Configure `ALLOWED_ROLE_IDS` with your role ID

```
/listplans
```

**Expected Result:**
- [ ] Command executes successfully
- [ ] No permission error

#### Test 22: Command without Allowed Role
**Setup:** Remove your role or use a different user

```
/listplans
```

**Expected Result:**
- [ ] Error message: "You do not have permission"
- [ ] Command does not execute

#### Test 23: No Role Restrictions
**Setup:** Leave `ALLOWED_ROLE_IDS` empty

```
/listplans
```

**Expected Result:**
- [ ] Any user can execute commands
- [ ] No permission checks

### ✅ Error Handling Tests

#### Test 24: Invalid Pterodactyl URL
**Setup:** Set incorrect `PTERODACTYL_URL` in `.env`

```
/listusers
```

**Expected Result:**
- [ ] Error message appears
- [ ] Connection error is displayed

#### Test 25: Invalid API Key
**Setup:** Set incorrect `PTERODACTYL_API_KEY` in `.env`

```
/listusers
```

**Expected Result:**
- [ ] Error message: "Unauthorized" or "403"
- [ ] API error details are shown

#### Test 26: Plan Selection Timeout
```
/createserver name:TimeoutTest userid:1
```
**Then wait 60 seconds without selecting a plan**

**Expected Result:**
- [ ] Timeout message appears
- [ ] Server is not created
- [ ] Dropdown is removed

### ✅ Edge Case Tests

#### Test 27: Very Long Server Name
```
/createserver name:ThisIsAVeryLongServerNameThatMightCauseIssuesWithThePterodactylAPI userid:1 plan:4gb
```

**Expected Result:**
- [ ] Either succeeds or shows appropriate error
- [ ] No bot crash

#### Test 28: Negative Values (Should be prevented by Discord)
```
/makeplan name:negative ram:-1024 disk:10240 cpu:300
```

**Expected Result:**
- [ ] Discord prevents negative values
- [ ] Command doesn't execute

#### Test 29: Zero CPU (Should be prevented)
```
/makeplan name:zerocpu ram:2048 disk:10240 cpu:0
```

**Expected Result:**
- [ ] Discord prevents values below minimum
- [ ] Minimum is 50%

#### Test 30: Create Plan with All Optional Parameters
```
/makeplan name:premium ram:16384 disk:102400 cpu:800 databases:5 backups:10 allocations:3
```

**Expected Result:**
- [ ] Plan created with all specifications
- [ ] All values are stored correctly

### ✅ Integration Tests

#### Test 31: Full Workflow - Plan to Server
1. Create a plan: `/makeplan name:workflow ram:2048 disk:10240 cpu:300`
2. Create a user: `/createuser email:workflow@test.com username:workflowuser firstname:Work lastname:Flow`
3. Note the user ID from step 2
4. Create a server: `/createserver name:WorkflowServer userid:<USER_ID> plan:workflow`
5. Verify in Pterodactyl panel
6. Delete the server: `/deleteserver serverid:<SERVER_ID>`
7. Delete the user: `/deleteuser userid:<USER_ID>`
8. Delete the plan: `/deleteplan name:workflow`

**Expected Result:**
- [ ] All steps complete successfully
- [ ] Resources are properly created and cleaned up
- [ ] No orphaned resources remain

#### Test 32: Multiple Servers from Same Plan
1. Create a plan: `/makeplan name:multi ram:1024 disk:5120 cpu:200`
2. Create 3 servers using the same plan
3. Verify all servers have identical specifications
4. Clean up all servers

**Expected Result:**
- [ ] All servers created successfully
- [ ] All servers have same specs from plan
- [ ] Plan can be reused multiple times

### ✅ Database Persistence Tests

#### Test 33: Plan Persistence After Restart
1. Create a plan: `/makeplan name:persist ram:2048 disk:10240 cpu:300`
2. Stop the bot (Ctrl+C)
3. Restart the bot: `node index.js`
4. List plans: `/listplans`

**Expected Result:**
- [ ] Plan still exists after restart
- [ ] Plan details are unchanged
- [ ] Database file (`json.sqlite`) exists

## Test Results Template

Copy this template to record your test results:

```
Test Date: ___________
Tester: ___________

Bot Startup: ☐ Pass ☐ Fail
Plan Management: ☐ Pass ☐ Fail
User Management: ☐ Pass ☐ Fail
Server Management: ☐ Pass ☐ Fail
Permission Tests: ☐ Pass ☐ Fail
Error Handling: ☐ Pass ☐ Fail
Edge Cases: ☐ Pass ☐ Fail
Integration Tests: ☐ Pass ☐ Fail
Database Persistence: ☐ Pass ☐ Fail

Notes:
_________________________________
_________________________________
_________________________________
```

## Common Issues and Solutions

### Issue: Commands not appearing
**Solution:** Wait up to 1 hour for global command sync, or kick and re-invite the bot

### Issue: "Unauthorized" errors
**Solution:** Verify you're using an Application API key, not a Client API key

### Issue: Server creation fails
**Solution:** Check DEFAULT_EGG_ID, DEFAULT_NEST_ID, and DEFAULT_LOCATION_ID in .env

### Issue: Plan selection doesn't work
**Solution:** Ensure at least one plan exists using `/makeplan`

### Issue: Permission denied for all users
**Solution:** Check ALLOWED_ROLE_IDS is correctly formatted (comma-separated, no spaces)

## Automated Testing (Future)

For automated testing, consider:
- Jest for unit tests
- Supertest for API testing
- Discord.js mocking for command testing

Example test structure:
```javascript
describe('Plan Database', () => {
  test('should create a plan', async () => {
    const result = await planDB.createPlan('test', 2048, 10240, 300);
    expect(result.success).toBe(true);
  });
});
```
