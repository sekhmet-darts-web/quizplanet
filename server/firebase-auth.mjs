// Inject Firebase Admin Auth configured for the intended project.
export function createAuthenticator(adminAuth){
 if(typeof adminAuth?.verifyIdToken!=="function")throw Error("Firebase Admin Auth required");
 return async function authenticate(header){
 const match=typeof header==="string"&&header.match(/^Bearer ([^\s]+)$/);
 if(!match)throw Error("Authentication required");
 const claims=await adminAuth.verifyIdToken(match[1],true);
 if(!claims?.uid||claims.aud!=="quizplanet-6cc60"||claims.iss!=="https://securetoken.google.com/quizplanet-6cc60")throw Error("Invalid identity");
 return {uid:claims.uid};
 };
}
