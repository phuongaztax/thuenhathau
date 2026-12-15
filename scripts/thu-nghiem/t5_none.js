delete S['requests/u_new'];
await W(4000);
ok('role',document.body.dataset.role);
ok('gateVisible',vis($('#gate')));
ok('seesCustomerData',/THỬ NGHIỆM|CÔNG TY TNHH BA/.test(document.body.innerText));
$('#bReq').click();await W(800);
ok('requestSaved',!!S['requests/u_new']);
ok('message',txt('#reqSt'));
