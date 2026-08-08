#!/bin/bash
sed -i '/app.post("\/api\/auth\/withdraw"/,/});/d' server.ts
sed -i '325i\
app.post("/api/auth/withdraw", async (req, res) => {\
  if (!db) return res.status(500).json({ error: "Database not initialized" });\
  const { username, userId } = req.body;\
  if (!username || !userId) {\
    return res.status(400).json({ error: "Username and userId are required" });\
  }\
  try {\
    const trimmedUsername = username.trim().toLowerCase();\
    const accountRef = doc(db, "accounts", trimmedUsername);\
    const accountSnap = await getDoc(accountRef);\
    if (!accountSnap.exists()) {\
      return res.status(401).json({ error: "Account not found." });\
    }\
    const accountData = accountSnap.data();\
    if (accountData.userId !== userId) {\
      return res.status(403).json({ error: "Unauthorized." });\
    }\
    if (accountData.email) {\
      const emailRef = doc(db, "emails", accountData.email.trim().toLowerCase());\
      await deleteDoc(emailRef);\
    }\
    await deleteDoc(accountRef);\
    res.json({ success: true });\
  } catch (err: any) {\
    console.error("Withdraw Error:", err);\
    res.status(500).json({ error: "Internal server error" });\
  }\
});\
' server.ts
