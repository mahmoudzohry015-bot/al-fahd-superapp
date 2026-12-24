/* Orderak Customer Build — Local Admin/Staff Mutations Disabled (Cloud-Locked Read-Only) */
window.ORDERAK_READONLY_LOCKED = true;
function openStaffPortal() {
  if (typeof toast === 'function') toast('التطبيق محمي سحابياً للقراءة والطلب فقط 🔒');
}
