#!/bin/bash
sed -i '/export async function withdrawUserAccount() {/,/^}/c\
export async function withdrawUserAccount() {\
  const uid = await getAndEnsureAuthUid();\
  await clearAllUserData();\
\
  const sessionStr = localStorage.getItem("user_session");\
  if (sessionStr) {\
    try {\
      const session = JSON.parse(sessionStr);\
      if (session && session.username && session.userId === uid) {\
        await fetch("/api/auth/withdraw", {\
          method: "POST",\
          headers: { "Content-Type": "application/json" },\
          body: JSON.stringify({ username: session.username, userId: uid })\
        });\
      }\
    } catch (_) {}\
  }\
\
  const currentUser = auth.currentUser;\
  if (currentUser) {\
    try {\
      await deleteUser(currentUser);\
    } catch (authError) {\
      console.warn("Could not delete Auth user directly, proceeding to sign out instead:", authError);\
      try {\
        await auth.signOut();\
      } catch (_) {}\
    }\
  }\
\
  localStorage.removeItem("firebase_fallback_uid");\
}' src/firebase.ts
