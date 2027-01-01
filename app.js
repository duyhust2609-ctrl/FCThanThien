{
const $ = i => document.getElementById(i);
const e = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const vnd = n => (+n || 0).toLocaleString('vi-VN') + ' đ';
const CFG = window.CFG || {}, KHO = 'fctt-du-lieu';
const nho = { doc() { try { return JSON.parse(localStorage.getItem(KHO)); } catch { return null; } }, ghi(d) { try { localStorage.setItem(KHO, JSON.stringify(d)); } catch {} } };
const VT = v => /Thủ môn/.test(v) ? 'Thủ môn' : /Tiền vệ/.test(v) ? 'Tiền vệ' : /Tiền đạo/.test(v) ? 'Tiền đạo' : /vệ/.test(v) ? 'Hậu vệ' : 'Khác';
const K = t => t.ta > t.ho ? 'T' : t.ta < t.ho ? 'B' : 'H', KQ = { T: 'Thắng', B: 'Thua', H: 'Hòa' };
let D = null, tinh = '', loc = 'Tất cả', tim = '', bang = 'ban', mucQuy = 'chua', caiDat = null, dang = null, loiDD = '', lan = 0;

// Thi đua tính theo tháng, từ 1/2027: sang tháng mới tự đếm lại từ 0, số cũ vẫn xem được ở Thống kê
const thangCua = t => { const m = /(\d{1,2})\/(\d{4})$/.exec(t.ngay); return m ? m[2] + '-' + m[1].padStart(2, '0') : ''; };
const kyNay = () => { const k = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit' }).formatToParts(new Date()).filter(x => x.type !== 'literal').sort((a, b) => a.type < b.type ? 1 : -1).map(x => x.value).join('-'); return k < '2027-01' ? '2027-01' : k; };
const tenKy = k => `tháng ${+k.slice(5)}/${k.slice(0, 4)}`;
const tranKy = k => D.tran.filter(t => thangCua(t) === k);
function dem(k) { // [trận, bàn, MVP] của từng cầu thủ trong tháng
  const o = new Map(D.pl.map(p => [p.n, { tr: 0, ban: 0, mvp: 0 }])), c = (n, x, v) => { const q = o.get(n); if (q) q[x] += v; };
  tranKy(k).forEach(t => { new Set([...t.dc, ...t.db]).forEach(n => c(n, 'tr', 1)); t.gb.forEach(([n, v]) => c(n, 'ban', v)); c(t.mvp, 'mvp', 1); }); return o;
}
let kyXem = '';
const nguoi = n => D.pl.find(p => p.n === n);
const mat = p => `<span class="mat">${e(p?.so || (p?.n || '?')[0])}${p && /^[\w-]+$/.test(p.img) ? `<img src="faces/${p.img}.jpg" alt="" loading="lazy">` : ''}</span>`;
const lk = p => p ? `href="#ct-${p.id}"` : '';
const ngayNgan = s => String(s).replace(/\/\d{4}$/, '');

const MUC = [['chinh', 'Trang chủ', '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
  ['doi', 'Đội hình', '<path d="M8 3l4 2 4-2 5 4-3 4-1-1v11H7V10l-1 1-3-4z"/>'],
  ['tran', 'Trận đấu', '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/>'],
  ['bang', 'Thống kê', '<path d="M5 21V11M12 21V4M19 21v-7"/>'],
  ['quy', 'Quỹ đội', '<path d="M3 7h16a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2zM3 7l13-4v4"/><circle cx="16.5" cy="13" r="1"/>']];

function sinhNhat() {
  const n = new Date(), h = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  return D.pl.filter(p => p.sn).map(p => { let d = new Date(h.getFullYear(), p.sn[1] - 1, p.sn[0]); if (d < h) d = new Date(h.getFullYear() + 1, p.sn[1] - 1, p.sn[0]); return { p, con: Math.round((d - h) / 864e5) }; }).sort((a, b) => a.con - b.con);
}

// Lịch trận + điểm danh theo tài khoản. Máy chỉ giữ mã phiên, không giữ mật khẩu.
const toi = { phien: () => { try { return JSON.parse(localStorage.getItem('fctt-phien')); } catch {} }, doc() { const p = this.phien(); return p?.phien && D.pl.find(x => x.id === p.id); },
  ghi(o) { try { o ? localStorage.setItem('fctt-phien', JSON.stringify(o)) : localStorage.removeItem('fctt-phien'); } catch {} } };
const gui = async o => { try { return await (await fetch(CFG.api, { method: 'POST', body: JSON.stringify(o), signal: AbortSignal.timeout(30000) })).json(); } catch { return null; } };
const coTK = () => CFG.api && Array.isArray(D.tk);
function chao() {
  if (!coTK()) return '';
  const p = toi.doc();
  if (!p) return '<section class="chao"><span><b>Chào anh em FC Thân Thiện</b><small>Đăng nhập để điểm danh.</small></span><button type="button" class="nut" data-vao>Đăng nhập</button></section>';
  const q = D.quy.ng.find(x => x.n === p.n), s = dem(kyNay()).get(p.n);
  return `<section class="chao vao"><a class="hg" ${lk(p)}>${mat(p)}<span><small>Xin chào,</small><b>${e(p.n)}!</b></span></a><p>Tháng ${+kyNay().slice(5)}: ${s.tr} trận, ${s.ban} bàn, ${s.mvp} MVP</p><p>${e(D.quy.thang)}: ${q ? (q.ok ? '<span class="r">đã đóng</span>' : '<span class="c">chưa đóng</span>') : 'chưa có tên trong sổ quỹ'}</p>${laDT() ? '<button type="button" class="nut" data-ql="tao">Tạo trận mới</button>' : ''}<p><button type="button" class="chu" data-mk>Đổi mật khẩu</button> <button type="button" class="chu" data-ra>Đăng xuất</button></p></section>`;
}
// Quản lý lịch: chỉ hiện với đội trưởng, quyền thật được kiểm tra ở script
const laDT = () => !!D.dt && toi.doc()?.id === D.dt;
let choHuy = '', loiQL = null, banQL = false;
function nutQL(t) {
  if (!laDT()) return '';
  const n = (v, ten) => `<button type="button" data-ql="${v}" data-ma="${t.ma}"${banQL ? ' disabled' : ''}>${ten}</button>`;
  return `<div class="ql">${t.tt === 'Hủy' ? n('Mở', 'Mở lại lịch') : (t.mo ? n('nhac', 'Chép tin nhắc') : '') + n('sua', 'Sửa') + (t.tt === 'Mở' ? n('Đã chốt', 'Chốt đội') : n('Mở', 'Mở lại điểm danh')) + n('Hủy', choHuy === t.ma ? 'Bấm lần nữa để hủy' : 'Hủy lịch')}</div>${loiQL?.ma === t.ma ? `<p class="${loiQL.tot ? 'r' : 'c'}" role="status">${e(loiQL.loi)}</p>` : ''}`;
}
async function chep(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch {}
  const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok;
}
async function quanLy(v, ma) {
  const t = lichToi().find(x => x.ma === ma); loiQL = null;
  if (v === 'tao') return form({ buoc: 'lich', l: { loai: 'Trận đấu' } });
  if (!t || banQL) return;
  if (v === 'sua') return form({ buoc: 'lich', l: { ...t } });
  if (v === 'nhac') {
    const g = nhomDD(t), ok = await chep(`ĐIỂM DANH: ${tenLich(t)}\n${gioDep(t.luc)}${t.dd ? ', ' + t.dd : ''}${t.gc ? '\n' + t.gc : ''}\nHạn điểm danh: ${gioDep(t.han)}\nVào app bấm Tham gia hoặc Không tham gia: ${location.origin + location.pathname}\n${g.ch.length ? `Còn ${g.ch.length} người chưa trả lời: ${g.ch.map(p => p.n).join(', ')}` : 'Cả đội đã trả lời.'}`);
    loiQL = { ma, tot: ok, loi: ok ? 'Đã chép, dán vào nhóm Zalo.' : 'Máy không cho chép tự động.' }; return ve(true);
  }
  if (v === 'Hủy' && choHuy !== ma) { choHuy = ma; return ve(true); }
  choHuy = ''; banQL = true; lan++; ve(true);
  const r = await gui({ x: 'ql', phien: toi.phien()?.phien, ma, tt: v });
  banQL = false; lan++; nhanLich(r?.lich); if (hetPhien(r)) return;
  if (!r?.ok) loiQL = { ma, loi: r?.loi || 'Chưa lưu được, kiểm tra mạng rồi bấm lại.' }; ve(true);
}
function hetPhien(r) { if (!r?.het) return false; const tk = toi.phien()?.tk; toi.ghi(null); ve(true); F = null; form({ buoc: 'vao', tk, loi: 'Phiên đã hết, đăng nhập lại giúp nhé.' }); return true; }
const gioDep = s => { const m = /^(\d+)-(\d+)-(\d+) (\d+):(\d+)$/.exec(s); return m ? `${['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][new Date(+m[1], m[2] - 1, +m[3]).getDay()]} ${m[3]}/${m[2]}, ${m[4]}h${m[5]}` : s; };
const lichToi = () => (D.lich || []).filter(t => /^L\d+$/.test(t.ma));
const tenLich = t => t.loai === 'Trận đấu' ? 'Gặp ' + t.td : t.td;
function nhomDD(t) { const o = new Map(t.tra.map(x => [x[0], x])); return { di: D.pl.filter(p => o.get(p.id)?.[1] === 1), ko: D.pl.filter(p => o.get(p.id)?.[1] === 0), ch: D.pl.filter(p => !o.has(p.id)) }; }
function nutDD(t) {
  const p = toi.doc(), c = p && t.tra.find(x => x[0] === p.id)?.[1], luu = dang?.ma === t.ma;
  if (t.tt === 'Hủy') return '<p class="c">Lịch này đã hủy.</p>';
  if (!t.mo) return `<p class="mo">Đã khóa điểm danh.${p ? (c === 1 ? ' Bạn đã chọn Tham gia.' : c === 0 ? ' Bạn đã chọn Không tham gia.' : '') : ''}</p>`;
  const n = (v, ten) => `<button type="button" role="radio" aria-checked="${luu ? dang.di === v : c === v}" data-dd="${v}" data-ma="${t.ma}"${luu ? ' disabled' : ''}>${ten}</button>`;
  return `<div class="dd" role="radiogroup" aria-label="Điểm danh">${n(1, 'Tham gia')}${n(0, 'Không tham gia')}</div><p class="mo">${luu ? 'Đang lưu…' : p ? `Điểm danh với tên <b>${e(p.n)}</b>.` : 'Cần đăng nhập để điểm danh.'}</p>${loiDD && loiDD.ma === t.ma ? `<p class="c" role="alert">${e(loiDD.loi)}</p>` : ''}`;
}
function theLich(t) {
  const g = nhomDD(t);
  return `<section class="lich"><a href="#${t.ma}"><h3>${e(tenLich(t))}</h3><p>${e(gioDep(t.luc))}${t.dd ? ', ' + e(t.dd) : ''}</p></a>${t.gc ? `<p class="mo">${e(t.gc)}</p>` : ''}${nutDD(t)}<a class="dem" href="#${t.ma}"><b class="r">${g.di.length} tham gia</b>, ${g.ko.length} không, ${g.ch.length} chưa trả lời</a>${nutQL(t)}</section>`;
}
function chiTietLich(t) {
  const g = nhomDD(t), tran = t.loai === 'Trận đấu' && t.tt !== 'Hủy', gio = new Map(t.tra.map(x => [x[0], x[2]]));
  const o = (ten, L) => L.length ? `<h2>${ten} (${L.length})</h2><ul class="ds">${L.map(p => `<li class="dong"><span class="ng">${mat(p)}<b>${e(p.n)}</b></span><small class="mo">${gio.has(p.id) ? e(gioDep(gio.get(p.id)).replace(/^.*? (?=\d+\/)/, '')) : ''}</small></li>`).join('')}</ul>` : '';
  const bao = tran ? [g.di.length < 7 && `Mới có ${g.di.length} người, cần ít nhất 7.`, !g.di.some(p => /Thủ môn/.test(p.vt)) && 'Chưa có thủ môn.'].filter(Boolean) : [];
  return `<a class="ve" href="#chinh" data-ve>Quay lại</a><h1>${e(tenLich(t))}</h1><p>${e(gioDep(t.luc))}${t.dd ? ', ' + e(t.dd) : ''}</p>${t.mo ? `<p class="mo">Hạn điểm danh: ${e(gioDep(t.han))}</p>` : ''}${t.gc ? `<p>${e(t.gc)}</p>` : ''}${nutDD(t)}${nutQL(t)}${bao.map(x => `<p class="c">${x}</p>`).join('')}${o('Tham gia', g.di)}${o('Không tham gia', g.ko)}${o('Chưa trả lời', g.ch)}`;
}
let F = null; // bảng nhập: {buoc: 'vao' | 'doi' | 'tim' | 'lich', tk, mk, sau, l, loi, ban}
function form(o) { F = { ...F, loi: '', ban: false, ...o }; veForm(); }
function formLich(o) {
  const l = F.l, tran = l.loai !== 'Sự kiện', nut = (v, ten) => `<button type="button" data-loai="${v}" aria-pressed="${l.loai === v}">${ten}</button>`;
  return `<h2>${l.ma ? 'Sửa lịch' : 'Tạo lịch mới'}</h2><form id="flich"><div class="hai">${nut('Trận đấu', 'Trận đấu')}${nut('Sự kiện', 'Sự kiện khác')}</div>${o('ltd', tran ? 'Đối thủ' : 'Tên sự kiện', `value="${e(l.td)}" maxlength="80" autocomplete="off" required`)}
    <div class="hai"><div>${o('lng', 'Ngày', `type="date" value="${e((l.luc || '').slice(0, 10))}" required`)}</div><div>${o('lgi', 'Giờ', `type="time" value="${e((l.luc || '').slice(11))}" required`)}</div></div>${o('ldd', 'Sân, địa điểm', `value="${e(l.dd)}" maxlength="80" autocomplete="off"`)}
    ${o('lhan', 'Hạn điểm danh, tự đặt trước 3 tiếng', `type="datetime-local" value="${e((l.han || '').replace(' ', 'T'))}"`)}${o('lgc', 'Ghi chú, cả đội đọc được', `value="${e(l.gc)}" maxlength="300" autocomplete="off"`)}${F.loi ? `<p class="c" role="alert">${e(F.loi)}</p>` : ''}<button class="nut"${F.ban ? ' disabled' : ''}>${F.ban ? 'Đang lưu…' : l.ma ? 'Lưu thay đổi' : 'Tạo lịch'}</button></form>`;
}
const docLich = () => ({ ...F.l, td: $('ltd').value.trim(), luc: $('lng').value || $('lgi').value ? $('lng').value + ' ' + $('lgi').value : '', dd: $('ldd').value.trim(), han: $('lhan').value.replace('T', ' '), gc: $('lgc').value.trim() });
document.addEventListener('change', x => {
  if (x.target.id === 'lhan') F.tay = true;
  if (!/^(lng|lgi)$/.test(x.target.id) || F.tay || F.l.ma || !$('lng').value || !$('lgi').value) return;
  const d = new Date($('lng').value + 'T' + $('lgi').value), p = n => String(n).padStart(2, '0'); d.setHours(d.getHours() - 3);
  $('lhan').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
});
async function luuLich() {
  const l = docLich(); if (!l.td) return form({ l, loi: 'Chưa nhập đối thủ hoặc tên sự kiện.' });
  form({ l, ban: true }); lan++;
  const r = await gui({ x: 'ql', phien: toi.phien()?.phien, ma: l.ma, loai: l.loai, td: l.td, luc: l.luc, dd: l.dd, han: l.han, gc: l.gc });
  lan++; nhanLich(r?.lich); if (hetPhien(r)) return;
  if (!r?.ok) { if (F) form({ loi: r?.loi || 'Chưa lưu được, kiểm tra mạng rồi bấm lại.' }); return; }
  F = null; $('hoi').innerHTML = ''; $('hoi').hidden = true; ve(true);
}
function veForm() {
  const o = (id, ten, them) => `<label for="${id}">${ten}</label><input id="${id}" ${them}>`, so = 'type="password" inputmode="numeric" maxlength="6" required';
  const than = F.buoc === 'lich' ? formLich(o) : F.buoc === 'tim' ? `<h2>Tên đăng nhập của bạn</h2><input type="search" id="timten" placeholder="Tìm tên hoặc số áo" aria-label="Tìm tên"><ul class="ds" id="dsten"></ul>` :
    F.buoc === 'vao' ? `<h2>Đăng nhập</h2><form id="fvao">${o('ftk', 'Tên đăng nhập', `value="${e(F.tk || '')}" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Viết liền không dấu" required`)}${o('fmk', 'Mật khẩu', so + ' autocomplete="current-password"')}<p class="mo">Lần đầu dùng 123456. Quên mật khẩu thì nhờ đội trưởng đặt lại.</p>${F.loi ? `<p class="c" role="alert">${e(F.loi)}</p>` : ''}<button class="nut"${F.ban ? ' disabled' : ''}>${F.ban ? 'Đang kiểm tra…' : 'Đăng nhập'}</button></form><button type="button" class="chu" data-tim>Quên tên đăng nhập</button>` :
    `<h2>${F.cu ? 'Đổi mật khẩu' : 'Chọn mật khẩu riêng'}</h2><p class="mo">${F.cu ? '' : 'Chỉ cần làm một lần. '}Chọn 6 số dễ nhớ, đừng dùng mã PIN ngân hàng.</p><form id="fdoi"><input type="hidden" autocomplete="username" value="${e(F.tk || '')}">${F.cu ? o('fmk', 'Mật khẩu đang dùng', so + ' autocomplete="current-password"') : ''}${o('fm1', 'Mật khẩu mới, 6 số', so + ' autocomplete="new-password"')}${o('fm2', 'Nhập lại lần nữa', so + ' autocomplete="new-password"')}${F.loi ? `<p class="c" role="alert">${e(F.loi)}</p>` : ''}<button class="nut"${F.ban ? ' disabled' : ''}>${F.ban ? 'Đang lưu…' : 'Lưu mật khẩu'}</button></form>`;
  $('hoi').innerHTML = `<div class="hop" role="dialog" aria-modal="true" aria-label="${F.buoc === 'lich' ? 'Lịch trận' : 'Tài khoản'}">${than}<button type="button" class="nut phu" data-dong>Đóng</button></div>`; $('hoi').hidden = false;
  if (F.buoc === 'tim') dsTen(''); const i = $('hoi').querySelector('input:not([type=hidden])'); if (!F.ban && F.buoc !== 'lich') (F.buoc === 'vao' && F.tk ? $('fmk') : i)?.focus({ preventScroll: true });
}
function dsTen(k) { k = k.trim().toLowerCase(); const m = new Map(D.tk); $('dsten').innerHTML = D.pl.filter(p => m.has(p.id) && (!k || [p.n, p.ht, p.ao, p.so].join(' ').toLowerCase().includes(k))).sort((a, b) => a.n.localeCompare(b.n, 'vi')).map(p => `<li><button type="button" class="hg" data-tk="${e(m.get(p.id))}">${mat(p)}<span><b>${e(p.n)}</b><small>${e(m.get(p.id))}</small></span></button></li>`).join('') || '<li class="mo">Không có ai khớp.</li>'; }
function vaoXong(r) { toi.ghi({ phien: r.phien, id: r.id, tk: F.tk }); const s = F.sau; F = null; $('hoi').innerHTML = ''; $('hoi').hidden = true; ve(true); if (s) diemDanh(s.ma, s.di); }
document.addEventListener('submit', async x => {
  x.preventDefault(); if (!F || F.ban) return; const matMang = 'Chưa kết nối được, thử lại giúp nhé.';
  if (x.target.id === 'flich') return luuLich();
  if (x.target.id === 'fvao') {
    const tk = $('ftk').value.trim(), mk = $('fmk').value; form({ tk, ban: true });
    const r = await gui({ x: 'vao', tk, mk }); if (!F) return;
    if (r?.doi) form({ buoc: 'doi', mk, cu: false }); else if (r?.ok) vaoXong(r); else form({ loi: r?.loi || matMang });
  } else {
    const m1 = $('fm1').value, m2 = $('fm2').value, mk = F.cu ? $('fmk').value : F.mk;
    if (!/^\d{6}$/.test(m1)) return form({ loi: 'Mật khẩu mới phải đủ 6 số.' }); if (m1 !== m2) return form({ loi: 'Hai lần nhập chưa giống nhau.' });
    form({ ban: true }); const r = await gui({ x: 'doi', tk: F.tk, mk, moi: m1 }); if (!F) return;
    if (r?.ok) vaoXong(r); else form({ loi: r?.loi || matMang });
  }
});
const nhanLich = L => { if (Array.isArray(L)) { D.lich = L; nho.ghi(D); } };
async function diemDanh(ma, di) {
  const p = toi.doc(); if (!p) return form({ buoc: 'vao', sau: { ma, di } });
  if (dang) return;
  dang = { ma, di }; loiDD = ''; lan++; ve(true);
  const r = await gui({ x: 'dd', phien: toi.phien().phien, ma, di });
  dang = null; lan++; nhanLich(r?.lich); if (!r?.ok) loiDD = { ma, loi: r?.loi || 'Chưa lưu được, kiểm tra mạng rồi bấm lại.' };
  if (r?.het) { const tk = toi.phien()?.tk; toi.ghi(null); loiDD = ''; ve(true); return form({ buoc: 'vao', tk, sau: { ma, di }, loi: 'Phiên đã hết, đăng nhập lại giúp nhé.' }); }
  ve(true);
}

const TRANG = {
  chinh() {
    const ky = kyNay(), L = tranKy(ky), S = dem(ky), t = L.at(-1), c = { T: 0, H: 0, B: 0 }; L.forEach(x => c[K(x)]++);
    const top = D.pl.filter(p => S.get(p.n).ban).sort((a, b) => S.get(b.n).ban - S.get(a.n).ban).slice(0, 3), m = t && nguoi(t.mvp);
    return chao() + lichToi().map(theLich).join('') + (t ? `<a class="tran-moi" href="#${e(t.ma)}"><p>${KQ[K(t)]} ${e(t.dt)}, ${e(ngayNgan(t.ngay))}</p><div class="ts"><b>${t.ta} - ${t.ho}</b>${m && m.img ? `<img src="faces/${e(m.img)}.jpg" alt="">` : ''}</div>
      <div class="duoi">MVP: <strong>${e(t.mvp || 'chưa chọn')}</strong>${t.gb.length ? '. Ghi bàn: ' + e(t.gb.map(g => g[0] + (g[1] > 1 ? ' x' + g[1] : '')).join(', ')) : ''}</div></a>` : `<div class="ky-moi"><p>Thi đua ${tenKy(ky)}</p><b>Săn Điểm Trốn Quỹ</b><p>Chưa đá trận nào, tất cả cùng xuất phát từ 0.</p></div>`) +
      `<div class="o3"><div><b>${c.T}</b><span>thắng</span></div><div><b>${c.H}</b><span>hòa</span></div><div><b>${c.B}</b><span>thua</span></div></div>
      ${L.length ? `<h2>Trận gần nhất trong tháng</h2><div class="pd">${L.slice(-5).map(x => `<a class="${K(x)}" href="#${e(x.ma)}">${x.ta}-${x.ho}<small>${e(ngayNgan(x.ngay))}</small></a>`).join('')}</div>` : ''}
      ${top.length ? `<h2>Vua phá lưới ${tenKy(ky)}</h2><ul class="ds">${top.map(p => `<li><a class="hg" ${lk(p)}>${mat(p)}<span><b>${e(p.n)}</b><small>${S.get(p.n).tr} trận</small></span><span class="so">${S.get(p.n).ban} bàn</span></a></li>`).join('')}</ul>` : ''}
      <h2>Sinh nhật sắp tới</h2><ul class="ds">${sinhNhat().slice(0, 4).map(({ p, con }) => `<li><a class="hg" ${lk(p)}>${mat(p)}<span><b>${e(p.n)}</b><small>${p.sn[0]}/${p.sn[1]}</small></span><span class="${con < 8 ? 'r' : 'mo'}">${con === 0 ? 'Hôm nay' : con === 1 ? 'Ngày mai' : 'Còn ' + con + ' ngày'}</span></a></li>`).join('')}</ul>` + khungCai() +
      `<p class="mo" style="margin-top:20px">${e(tinh)}</p>`;
  },
  doi() {
    return `<h1>${D.pl.length} cầu thủ</h1><p class="mo">Chỉ số do anh em tự chấm, thang 100.</p><input id="tim" type="search" placeholder="Tìm tên hoặc số áo" aria-label="Tìm cầu thủ" value="${e(tim)}">
      <div class="loc">${['Tất cả', 'Thủ môn', 'Hậu vệ', 'Tiền vệ', 'Tiền đạo'].map(x => `<button type="button" data-loc="${x}" aria-pressed="${x === loc}">${x}</button>`).join('')}</div><ul class="ds" id="dsct">${dsCauThu()}</ul>`;
  },
  tran() {
    const ky = kyNay(), L = tranKy(ky), C = D.tran.filter(t => thangCua(t) !== ky), tong = (A, x) => A.reduce((a, t) => a + t[x], 0);
    const ds = A => `<ul class="ds" style="margin-top:10px">${A.slice().reverse().map(t => `<li><a class="hg" href="#${e(t.ma)}"><span class="ti ${K(t)}">${t.ta}-${t.ho}</span><span><b>${e(t.dt)}</b><small>${e(ngayNgan(t.ngay))}${t.san ? ', sân ' + e(t.san) : ''}</small></span><small class="p">${t.mvp ? 'MVP<br>' + e(t.mvp) : ''}</small></a></li>`).join('')}</ul>`;
    return `<h1>${L.length} trận ${tenKy(ky)}</h1><p class="mo">${L.length ? `Ghi ${tong(L, 'ta')} bàn, thủng lưới ${tong(L, 'ho')} bàn.` : 'Trận đầu tiên của tháng sẽ hiện ở đây.'}</p>${L.length ? ds(L) : ''}${C.length ? `<h2>Các tháng trước (${C.length} trận)</h2>${ds(C)}` : ''}`;
  },
  bang() {
    const B = { ban: ['Bàn thắng', 'bàn'], mvp: ['MVP', 'lần'], tr: ['Ra sân', 'trận'] }, nay = kyNay(), ky = kyXem || nay, S = dem(ky), T = [...new Set([nay, ...D.tran.map(thangCua).filter(Boolean)])].sort().reverse();
    const L = D.pl.map(p => ({ ...p, ...S.get(p.n) })).filter(p => p[bang]).sort((a, b) => b[bang] - a[bang] || a.tr - b.tr), mx = L[0]?.[bang] || 1;
    return `<h1>Thống kê ${tenKy(ky)}</h1><div class="loc">${T.map(k => `<button type="button" data-ky="${k}" aria-pressed="${k === ky}">Tháng ${+k.slice(5)}/${k.slice(0, 4)}</button>`).join('')}</div><div class="loc">${Object.keys(B).map(k => `<button type="button" data-bang="${k}" aria-pressed="${k === bang}">${B[k][0]}</button>`).join('')}</div>
      <ul class="ds">${L.map(p => `<li><a class="tk" ${lk(p)}><span class="so v">${1 + L.filter(q => q[bang] > p[bang]).length}</span>${mat(p)}<span><b>${e(p.n)}</b><span class="thanh" style="display:block"><i style="width:${p[bang] / mx * 100}%"></i></span></span><span class="so" style="font-size:24px">${p[bang]}</span></a></li>`).join('') || `<li class="mo">${ky === nay ? 'Tháng mới, tất cả bắt đầu từ 0.' : 'Chưa có số liệu.'}</li>`}</ul>`;
  },
  quy() {
    const q = D.quy, ro = q.ng.filter(x => x.ok), ch = q.ng.filter(x => !x.ok), ds = mucQuy === 'chua' ? ch : ro, i = q.khoan.indexOf(q.thang);
    const j = q.khoan.indexOf('Tài trợ'), tt = x => j < 0 ? 0 : x.k[j] || 0, nha = q.ng.filter(tt).sort((a, b) => tt(b) - tt(a)), tong = nha.reduce((a, x) => a + tt(x), 0);
    const M = [['chua', `Chưa đóng (${ch.length})`], ['roi', `Đã đóng (${ro.length})`], ['tt', `Bonus (${nha.length})`], ['chi', `Khoản chi (${q.ct.length})`]];
    return `<h1>Quỹ đội</h1><div class="du">${vnd(q.du)}</div><p class="mo">${e(q.thang)}: ${ro.length}/${q.ng.length} người đã đóng đủ mức ${vnd(q.muc)}.</p><div class="thanh"><i style="width:${ro.length / (q.ng.length || 1) * 100}%"></i></div>
      <div class="vao"><div><b>${vnd(q.thu)}</b><span>tổng thu</span></div><div><b>${vnd(q.chi)}</b><span>tổng chi</span></div>${j < 0 ? '' : `<button type="button" class="bonus" data-quy="tt"><b>${vnd(tong)}</b><span>Bonus (tài trợ), ${nha.length} người, đã tính trong tổng thu</span></button>`}</div><p class="mo">Số dư đầu kỳ, từ 1/1/2027: ${vnd(q.dau)}</p>
      <div class="loc" style="margin-top:20px;flex-wrap:wrap">${M.map(([k, t]) => `<button type="button" data-quy="${k}" aria-pressed="${k === mucQuy}">${t}</button>`).join('')}</div>
      <ul class="ds">${mucQuy === 'chi' ? q.ct.slice().reverse().map(c => `<li class="dong"><span>${e(c[1])}<small>${e(c[0])}</small></span><b>${vnd(c[2])}</b></li>`).join('') : mucQuy === 'tt' ? nha.map(x => { const p = nguoi(x.n); return `<li class="dong"><a class="hg" ${lk(p)}>${mat(p || { n: x.n })}<b>${e(x.n)}</b></a><b class="r">${vnd(tt(x))}</b></li>`; }).join('') : ds.map(x => { const con = q.muc - (x.k[i] || 0); return `<li class="dong"><span><b>${e(x.n)}</b><small>Đã đóng ${vnd(x.t - tt(x))}${tt(x) ? ', tài trợ ' + vnd(tt(x)) : ''}</small></span>${x.ok ? '<span class="r">Đã đóng</span>' : `<span class="c">${con < q.muc ? 'Còn thiếu ' + vnd(con) : 'Chưa đóng'}</span>`}</li>`; }).join('')}${(mucQuy === 'chi' ? q.ct : mucQuy === 'tt' ? nha : ds).length ? '' : `<li class="mo" style="padding:12px 0">${mucQuy === 'chi' ? 'Chưa có khoản chi nào.' : mucQuy === 'tt' ? 'Chưa có ai tài trợ.' : mucQuy === 'roi' ? 'Chưa có ai đóng.' : 'Cả đội đã đóng đủ.'}</li>`}</ul>`;
  }
};
function dsCauThu() {
  const k = tim.trim().toLowerCase();
  return D.pl.filter(p => (loc === 'Tất cả' || VT(p.vt) === loc) && (!k || [p.n, p.ht, p.ao, p.so].join(' ').toLowerCase().includes(k))).sort((a, b) => b.tg - a.tg)
    .map(p => `<li><a class="hg" ${lk(p)}>${mat(p)}<span><b>${e(p.n)}</b><small>${p.so ? 'Số ' + e(p.so) + ', ' : ''}${e(p.vt.toLowerCase())}</small></span><span class="so">${p.tg}</span></a></li>`).join('') || '<li class="mo">Không có ai khớp.</li>';
}
function cauThu(p) {
  const s = dem(kyNay()).get(p.n), CS = ['Tốc độ', 'Sức mạnh', 'Khéo léo', 'Sút', 'Chuyền', 'Phòng ngự'], dl = [['Tên trên áo', p.ao], ['Vị trí phụ', p.vt2], ['Chân thuận', p.ch], ['Chiều cao', p.cao ? p.cao + ' cm' : ''], ['Sinh nhật', p.sn ? p.sn.join('/') : ''], ['Điểm mạnh', p.m], ['Điểm yếu', p.y]].filter(x => x[1]);
  return `<a class="ve" href="#doi" data-ve>Quay lại</a><div class="ct">${mat(p)}<div><h1>${e(p.n)}</h1><p class="mo">${e(p.ht)}<br>${p.so ? 'Số ' + e(p.so) + ', ' : ''}${e(p.vt.toLowerCase())}</p></div></div>
    <p class="mo" style="margin:14px 0 0">Thành tích ${tenKy(kyNay())}</p><div class="o3" style="border-top:1px solid var(--vien);margin-top:6px"><div><b>${s.tr}</b><span>trận</span></div><div><b>${s.ban}</b><span>bàn</span></div><div><b>${s.mvp}</b><span>MVP</span></div></div>
    ${p.sl ? `<p class="noi">${e(p.sl)}</p>` : ''}<h2>Chỉ số ${p.tg}/100</h2>${CS.map((c, i) => `<div class="cs"><span>${c}</span><span class="thanh"><i style="width:${p.cs[i] * 10}%"></i></span><span class="so">${p.cs[i]}</span></div>`).join('')}
    <h2>Hồ sơ</h2><dl>${dl.map(([a, b]) => `<dt>${a}</dt><dd>${e(b)}</dd>`).join('')}</dl>`;
}
function tran(t) {
  const o = L => `<div class="luoi">${L.map(n => { const p = nguoi(n); return `<a ${lk(p)}>${mat(p || { n })}${e(n)}</a>`; }).join('')}</div>`, tt = [['Sân', t.san], ['Loại trận', t.loai], ['Sơ đồ', t.sd], ['Đội trưởng', t.dtr]].filter(x => x[1]), m = nguoi(t.mvp);
  return `<a class="ve" href="#tran" data-ve>Quay lại</a><div class="bang"><h3>FC Thân Thiện gặp ${e(t.dt)}</h3><b>${t.ta} - ${t.ho}</b><span class="ti ${K(t)}" style="font-size:16px">${KQ[K(t)]}</span><p class="mo" style="margin-top:12px">${e(t.ngay)}</p></div>
    ${t.mvp ? `<h2>MVP</h2><a class="hg" ${lk(m)}>${mat(m || { n: t.mvp })}<span><b>${e(t.mvp)}</b></span></a>` : ''}
    ${t.gb.length ? `<h2>Ghi bàn</h2><ul class="ds">${t.gb.map(([n, s]) => `<li class="dong"><span>${e(n)}</span><b class="so">${s}</b></li>`).join('')}</ul>` : ''}
    ${t.dc.length ? `<h2>Đá chính</h2>${o(t.dc)}` : ''}${t.db.length ? `<h2>Dự bị</h2>${o(t.db)}` : ''}<h2>Thông tin trận</h2><dl>${tt.map(([a, b]) => `<dt>${a}</dt><dd>${e(b)}</dd>`).join('')}</dl>`;
}

// Cài lên màn hình chính
const daCai = matchMedia('(display-mode: standalone)').matches || navigator.standalone, UA = navigator.userAgent, zalo = /Zalo|FBAN|FBAV/i.test(UA), ios = /iPhone|iPad/.test(UA);
addEventListener('beforeinstallprompt', x => { x.preventDefault(); caiDat = x; if (D) ve(); });
function khungCai() {
  if (daCai || self !== top) return '';
  const c = zalo ? 'Đang mở trong Zalo hoặc Facebook nên chưa cài được. Bấm nút ba chấm ở góc trên, chọn mở bằng trình duyệt, rồi làm tiếp ở đó.' : ios ? 'Trên iPhone: mở bằng Safari, bấm nút Chia sẻ, chọn "Thêm vào MH chính".' : caiDat ? 'Có icon riêng, mở toàn màn hình, xem được cả khi mất mạng.' : 'Trên Android: mở bằng Chrome, bấm nút ba chấm, chọn "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng".';
  return `<div class="cai"><h3>Cài app lên điện thoại</h3><p>${c}</p>${caiDat ? '<button class="nut" type="button" data-cai>Cài app</button>' : ''}</div>`;
}

let trangNen = 'chinh', cuon = {}, moTu = false;
function ve(giu) {
  if (!D) return;
  const h = location.hash.slice(1), ct = /^ct-(\d+)$/.exec(h), p = ct && D.pl.find(x => x.id === +ct[1]), t = D.tran.find(x => x.ma === h), l = lichToi().find(x => x.ma === h);
  if (p || t || l) { const y = giu ? $('to').scrollTop : 0; $('to-trong').innerHTML = p ? cauThu(p) : t ? tran(t) : chiTietLich(l); $('to').hidden = false; $('to').scrollTop = y; document.body.style.overflow = 'hidden'; if ($('khung').dataset.t && !giu) return; }
  else { $('to').hidden = true; document.body.style.overflow = ''; }
  const cu = $('khung').dataset.t, m = TRANG[h] ? h : giu && cu ? cu : p ? 'doi' : t ? 'tran' : 'chinh';
  if (cu) cuon[cu] = scrollY;
  $('khung').innerHTML = TRANG[m](); $('khung').dataset.t = m;
  $('duoi').innerHTML = MUC.map(([k, n, s]) => `<a href="#${k}"${k === m ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>${n}</a>`).join('');
  if (cu !== m) scrollTo(0, 0); else scrollTo(0, cuon[m] || 0);
}
addEventListener('hashchange', () => { moTu = true; ve(); });
document.addEventListener('click', x => {
  const b = x.target.closest('button,[data-ve]'); if (!b) return;
  if ('ve' in b.dataset && moTu) { x.preventDefault(); history.back(); return; }
  if (b.dataset.dd) { diemDanh(b.dataset.ma, +b.dataset.dd); return; }
  if ('dong' in b.dataset) { F = null; $('hoi').innerHTML = ''; $('hoi').hidden = true; return; }
  if (b.dataset.ql) return quanLy(b.dataset.ql, b.dataset.ma);
  if (b.dataset.loai) return form({ l: { ...docLich(), loai: b.dataset.loai } });
  if ('vao' in b.dataset) return form({ buoc: 'vao' });
  if ('mk' in b.dataset) return form({ buoc: 'doi', cu: true, tk: toi.phien().tk });
  if ('tim' in b.dataset) return form({ buoc: 'tim' });
  if (b.dataset.tk) return form({ buoc: 'vao', tk: b.dataset.tk });
  if ('ra' in b.dataset) { toi.ghi(null); ve(true); return; }
  if (b.dataset.loc) loc = b.dataset.loc; else if (b.dataset.ky) kyXem = b.dataset.ky; else if (b.dataset.bang) bang = b.dataset.bang; else if (b.dataset.quy) mucQuy = b.dataset.quy;
  else if ('cai' in b.dataset) { caiDat.prompt(); caiDat = null; } else if (b.id === 'moi') { tai(true); return; } else return;
  ve();
});
document.addEventListener('input', x => { if (x.target.id === 'timten') dsTen(x.target.value); else if (x.target.id === 'tim') { tim = x.target.value; $('dsct').innerHTML = dsCauThu(); } });

const hopLe = d => d && Array.isArray(d.pl) && d.pl.length && Array.isArray(d.tran) && d.quy;
async function tai(bam) {
  const nut = $('moi'); nut.textContent = 'Đang tải'; nut.disabled = true;
  if (!D) { const c = nho.doc(); if (hopLe(c)) { D = c; tinh = 'Dữ liệu lúc ' + c.luc; ve(); } }
  let moi = null; const lc = lan;
  if (CFG.api) try { moi = await (await fetch(CFG.api, { signal: AbortSignal.timeout(20000) })).json(); if (!hopLe(moi)) moi = null; } catch {}
  if (moi) { if (lc !== lan && D?.lich) moi.lich = D.lich; D = moi; // vừa bấm điểm danh trong lúc tải thì giữ kết quả mới hơn
    nho.ghi(moi); tinh = 'Cập nhật từ Google Sheet lúc ' + moi.luc; }
  else {
    if (!D) try { const j = await (await fetch('du-lieu.json')).json(); if (hopLe(j)) D = j; } catch {}
    if (D) tinh = CFG.api ? 'Chưa kết nối được, đang xem dữ liệu lúc ' + D.luc : 'Bản chạy thử, dữ liệu lúc ' + D.luc;
  }
  nut.disabled = false; nut.textContent = bam ? (moi ? 'Đã cập nhật' : CFG.api ? 'Mất kết nối' : 'Bản thử') : 'Làm mới'; if (bam) setTimeout(() => nut.textContent = 'Làm mới', 2500);
  if (D) ve(true); else $('khung').innerHTML = '<p class="mo" style="padding:24px 0">Chưa tải được dữ liệu. Kiểm tra mạng rồi bấm Làm mới.</p>';
}
tai();
// Có bản app mới thì tự tải lại, đang mở bảng nhập dở thì để tới lần mở sau
let coMoi = false, dk = null;
const taiApp = () => { if (coMoi && $('hoi').hidden) location.reload(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) return; dk?.update().catch(() => {}); if (coMoi && $('hoi').hidden) return taiApp(); if (D && CFG.api) tai(); });
if ('serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol)) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { coMoi = true; taiApp(); });
  navigator.serviceWorker.register('sw.js').then(r => dk = r).catch(() => {});
  $('moi').addEventListener('click', () => dk?.update().catch(() => {}));
}
}
