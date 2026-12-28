import assert from "node:assert/strict";
import test from "node:test";
import { complaintTrends } from "../lib/complaint-trends";

test("summarizes repeated concerns in descending order and counts critical reviews once", () => {
  const {metrics,summary} = complaintTrends([
    {topic:"injury",total:"1",critical:"1"},
    {topic:"waiting",total:"4",critical:0},
    {topic:"billing",total:2,critical:0},
  ]);
  assert.deepEqual(metrics, {flaggedReviews:7,criticalReviews:1,complaint_waiting:4,complaint_billing:2,complaint_injury:1});
  assert.match(summary,/4 reviews flagged for wait times, 2 reviews flagged for billing, 1 review flagged for injury/);
});
test("unknown labels are grouped without exposing review data", () => {
  const {metrics,summary} = complaintTrends([{topic:"private text", total:1, critical:0}]);
  assert.equal(metrics.complaint_other,1);
  assert.doesNotMatch(summary,/private text/);
  assert.equal(complaintTrends([]).metrics.flaggedReviews,0);
});
