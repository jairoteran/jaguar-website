import test from "node:test";
import assert from "node:assert/strict";
import { previewAdminData, applyPreviewAction } from "../src/lib/admin-preview";
const day = "2026-11-23";
const loyalty = { pointsPerVisit: 5, rewardThreshold: 50, rewardLabel: "Corte" };
function form(id: string, status?: string) { const f = new FormData(); f.set("id",id); if(status) f.set("status",status); return f; }
for (const status of ["NO_SHOW", "CANCELLED"] as const) {
 test(`${status} remains in customer history, awards no points and cannot complete`, () => {
  const data=previewAdminData(day); const booking=data.bookings[2]; const before=data.customers.find(c=>c.id===booking.customerId)!;
  const result=applyPreviewAction(data,"changeBookingStatus",form(booking.id,status),loyalty,day);
  assert.equal(result.result.ok,true);
  assert.equal(result.data.bookings[2].status,status);
  const after=result.data.customers.find(c=>c.id===booking.customerId)!;
  assert.equal(after.points,before.points); assert.equal(after.completedVisits,before.completedVisits); assert.deepEqual(after.movements,before.movements);
  assert.equal(after.appointments.find(b=>b.id===booking.id)?.status,status);
  const retry=applyPreviewAction(result.data,"completeVisit",form(booking.id),loyalty,day);
  assert.equal(retry.result.ok,false); assert.deepEqual(retry.data,result.data);
 });
}
test("future visit cannot be marked absent; cancellation is allowed",()=>{
 const data=previewAdminData("2026-11-24");
 assert.equal(applyPreviewAction(data,"changeBookingStatus",form(data.bookings[2].id,"NO_SHOW"),loyalty,day).result.ok,false);
 assert.equal(applyPreviewAction(data,"changeBookingStatus",form(data.bookings[2].id,"CANCELLED"),loyalty,day).result.ok,true);
});
test("completed visits remain closed and keep their points",()=>{
 const data=previewAdminData(day);
 assert.equal(applyPreviewAction(data,"changeBookingStatus",form(data.bookings[0].id,"NO_SHOW"),loyalty,day).result.ok,false);
 const completed=applyPreviewAction(data,"completeVisit",form(data.bookings[2].id),loyalty,day);
 assert.equal(completed.result.ok,true);assert.equal(completed.data.bookings[2].status,"COMPLETED");
 assert.equal(completed.data.customers[2].points,data.customers[2].points+5);
 assert.equal(applyPreviewAction(completed.data,"completeVisit",form(data.bookings[2].id),loyalty,day).result.ok,false);
});
