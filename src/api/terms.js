import client, { withAuth } from "./client";

// 약관 목록. 응답: [{ id, versionId, code, title, content, isRequired, agreed, ... }]
export async function fetchTerms(accessToken) {
  const res = await client.get("/term", withAuth(accessToken));
  return res.data;
}

// 약관 동의 저장. agreements: [{ versionId, agreed }]. 응답: { userRole }
export async function saveTermAgreements(agreements, accessToken) {
  const res = await client.post("/term", { agreements }, withAuth(accessToken));
  return res.data;
}
