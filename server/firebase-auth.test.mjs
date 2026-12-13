import test from "node:test";
import assert from "node:assert/strict";
import {createAuthenticator} from "./firebase-auth.mjs";
const valid={uid:"player1",aud:"quizplanet-6cc60",iss:"https://securetoken.google.com/quizplanet-6cc60"};
test("valid identity and revocation check",async()=>{const auth=createAuthenticator({verifyIdToken:async(token,revoked)=>{assert.equal(token,"example");assert.equal(revoked,true);return valid;}});assert.deepEqual(await auth("Bearer example"),{uid:"player1"});await assert.rejects(auth("example"));await assert.rejects(auth("Bearer a b"));});
test("reject foreign project and revoked tokens",async()=>{for(const claims of [{...valid,aud:"other"},{...valid,iss:"other"},{...valid,uid:""}]){const auth=createAuthenticator({verifyIdToken:async()=>claims});await assert.rejects(auth("Bearer example"));}const auth=createAuthenticator({verifyIdToken:async()=>{throw Error("revoked");}});await assert.rejects(auth("Bearer example"));});
