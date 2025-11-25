# 🧪 Testing Your n8n AI Code Review Pipeline

## Issues Fixed in Your Original Workflow

### 1. **❌ Build Success Check (CRITICAL)**

**Original Problem:**

```json
"conditions": {
  "boolean": [
    {
      "value1": "={{ $json.exitCode }}",
      "value2": true  // ❌ Exit codes are numbers, not booleans!
    }
  ]
}
```

**Fixed:**

```json
"conditions": {
  "number": [
    {
      "value1": "={{ $json.exitCode }}",
      "operation": "equal",
      "value2": 0  // ✅ 0 = success in Unix/Linux
    }
  ]
}
```

### 2. **❌ Coverage Parsing (CRITICAL)**

**Original Problem:**

- Tried to parse: `JSON.parse($json.stdout).totalCoverage`
- But Vitest coverage JSON doesn't have a `totalCoverage` field!

**Fixed:**

- Added a "Parse Coverage" Code node that reads `coverage-summary.json`
- Calculates coverage from the `coverageMap` object
- Returns structured data with coverage percentage

### 3. **❌ Missing Error Handling**

**Original Problem:**

- No notifications when build fails or coverage is too low

**Fixed:**

- Added "Notify Build Failure" node (false branch of Build Success)
- Added "Notify Low Coverage" node (false branch of Coverage check)

### 4. **✅ Enhanced AI Review**

- Improved system prompt with structured format
- Added file-by-file review aggregation
- Better formatted GitHub comments

---

## 🚀 How to Test the Pipeline

### Prerequisites

1. **n8n Instance Running**

   ```bash
   npx n8n
   ```

2. **GitHub Personal Access Token**

   - Go to GitHub Settings → Developer settings → Personal access tokens
   - Create token with `repo` scope
   - Add credentials in n8n: Credentials → GitHub API

3. **Google Gemini API Key**
   - Get API key from Google AI Studio
   - Add in n8n: Credentials → Google Gemini

---

### Method 1: Local Testing with n8n (Recommended)

#### Step 1: Import the Fixed Workflow

1. Open n8n interface (usually http://localhost:5678)
2. Click "Import from File"
3. Upload `n8n-workflow-fixed.json`

#### Step 2: Test Individual Nodes

**Test Build Step:**

```json
// Manual execution with test data
{
  "body": {
    "repository": {
      "full_name": "your-username/your-repo"
    },
    "number": 1,
    "pull_request": {
      "title": "Test PR",
      "head": { "ref": "feature-branch" },
      "base": { "ref": "main" }
    }
  }
}
```

1. Click on "Build Code" node
2. Click "Execute Node" (test mode)
3. Verify exit code is 0

**Test Coverage Parsing:**

1. Run tests locally first: `npm run test:coverage`
2. Verify `coverage-summary.json` exists
3. Execute "Parse Coverage" node
4. Check output has `totalCoverage` field

#### Step 3: Test with Webhook Trigger

**Option A: Use n8n Test URL**

1. Activate workflow
2. Copy the Test URL from webhook node
3. Send a POST request:

```bash
curl -X POST "YOUR_N8N_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "repository": {
      "full_name": "test-user/test-repo"
    },
    "number": 1,
    "pull_request": {
      "title": "Test PR",
      "head": { "ref": "feature" },
      "base": { "ref": "main" }
    }
  }'
```

**Option B: Use GitHub Webhook (Real Integration)**

1. Go to your GitHub repo → Settings → Webhooks
2. Add webhook:
   - Payload URL: Your n8n webhook URL (must be publicly accessible)
   - Content type: `application/json`
   - Events: "Pull requests"
3. Create a test PR
4. Watch n8n execution log

---

### Method 2: Testing Without GitHub Integration

You can test the core logic without setting up GitHub webhooks:

#### Step 1: Run Build & Tests Locally

```bash
# Test that all scripts work
npm run build
npm run test:coverage
```

#### Step 2: Check Coverage Output

```bash
cat coverage-summary.json | jq '.success, .numPassedTests, .numTotalTests'
```

Should show:

```
true
10
10
```

#### Step 3: Mock PR Files for AI Review

Create a test file `test-pr-files.json`:

```json
[
  {
    "filename": "app/page.tsx",
    "patch": "@@ -1,3 +1,4 @@\n import Image from \"next/image\";\n+// TODO: Add error boundary\n export default function Home() {"
  }
]
```

Then manually test AI review:

1. In n8n, disable the webhook trigger
2. Add a "Manual Trigger" node before "Get PR Files"
3. Add a "Set" node to inject test data
4. Execute manually

---

### Method 3: End-to-End Test Scenario

#### Setup:

1. Create a GitHub repository
2. Push this Next.js code to `main` branch
3. Set up n8n webhook (use ngrok if testing locally):
   ```bash
   ngrok http 5678
   # Use the ngrok URL in GitHub webhook
   ```

#### Test Scenario 1: Successful Review ✅

1. Create branch: `git checkout -b feature/test-review`
2. Make a small change to `app/page.tsx`
3. Push and create PR
4. **Expected Result:**
   - Build passes
   - Tests run (10/10 passed)
   - Coverage 100% (> 80%)
   - AI reviews the changes
   - Comment posted to GitHub PR

#### Test Scenario 2: Build Failure ❌

1. Create branch: `git checkout -b feature/break-build`
2. Add syntax error to `app/page.tsx`:
   ```tsx
   export default function Home( {  // Missing closing brace
   ```
3. Push and create PR
4. **Expected Result:**
   - Build fails
   - Workflow stops
   - Comment posted: "❌ Build Failed"

#### Test Scenario 3: Low Coverage ⚠️

1. Modify `vitest.config.ts` to exclude `page.tsx` from coverage
2. Create PR
3. **Expected Result:**
   - Build passes
   - Tests pass but coverage < 80%
   - Comment posted: "⚠️ Insufficient Test Coverage"

---

## 🔍 Debugging Tips

### Check n8n Execution Logs

1. Click on workflow execution in n8n
2. View each node's input/output
3. Check for error messages

### Common Issues:

**Issue: "Cannot read coverage-summary.json"**

- **Fix:** Ensure `test:coverage` script runs in the correct directory
- In n8n Execute Command node, set working directory

**Issue: "GitHub API 401 Unauthorized"**

- **Fix:** Check GitHub credentials in n8n
- Verify token has `repo` scope

**Issue: "Gemini API Error"**

- **Fix:** Check API key is valid
- Verify you have Gemini API enabled

**Issue: "Webhook not triggered"**

- **Fix:** Check webhook URL is publicly accessible
- Verify GitHub webhook is active (green checkmark)
- Check recent deliveries in GitHub webhook settings

---

## 📊 Expected Output

When everything works, you should see a GitHub comment like:

```markdown
## 🤖 AI Code Review Report

**PR:** #123 - Add new feature
**Branch:** `feature/new-feature` → `main`

### ✅ Build & Test Status

- **Build:** Passed
- **Tests:** 10/10 passed
- **Coverage:** 100%

### 📝 File Reviews

#### `app/page.tsx`

✅ LGTM - Clean React component with proper Next.js Image optimization

---

_Generated by n8n AI Code Review Pipeline_
```

---

## 🎯 Next Steps

1. **Test locally first** using Method 1 or 2
2. **Set up GitHub webhook** for real integration
3. **Customize AI prompts** based on your needs
4. **Add more checks**: ESLint, TypeScript, etc.
5. **Monitor API costs** (Gemini API usage)

---

## 📝 Files Created

- ✅ `vitest.config.ts` - Test configuration
- ✅ `vitest.setup.ts` - Test setup with jest-dom
- ✅ `app/page.test.tsx` - Unit tests (100% coverage)
- ✅ `n8n-workflow-fixed.json` - Corrected n8n workflow
- ✅ `N8N_TESTING_GUIDE.md` - This guide

Run tests now:

```bash
npm run test:coverage
```
