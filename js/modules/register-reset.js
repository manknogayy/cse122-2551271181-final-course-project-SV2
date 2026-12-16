import { create, getAll, update } from '../api.js';
import { applySavedTheme, mountDemoBar, showToast } from '../main.js';

function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Xử lý đăng ký tài khoản mới và lưu xuống bảng users */
function initRegister() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    ['errFullName', 'errUsername', 'errClassId', 'errEmail', 'errPassword', 'errConfirmPassword', 'errTerms'].forEach((id) => setErr(id, ''));

    const role = form.querySelector('input[name="role"]:checked')?.value || 'student';
    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const classId = document.getElementById('regClassId').value;
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const terms = document.getElementById('regTerms').checked;

    let valid = true;
    if (fullName.length < 3) { setErr('errFullName', 'Họ tên tối thiểu 3 ký tự.'); valid = false; }
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) { setErr('errUsername', 'Tên đăng nhập gồm 4–20 ký tự chữ, số hoặc _.'); valid = false; }
    if (!classId) { setErr('errClassId', 'Vui lòng chọn lớp học.'); valid = false; }
    if (!isValidEmail(email)) { setErr('errEmail', 'Email không đúng định dạng.'); valid = false; }
    if (password.length < 6) { setErr('errPassword', 'Mật khẩu cần tối thiểu 6 ký tự.'); valid = false; }
    if (confirmPassword !== password) { setErr('errConfirmPassword', 'Mật khẩu xác nhận không khớp.'); valid = false; }
    if (!terms) { setErr('errTerms', 'Bạn cần đồng ý với quy định hệ thống.'); valid = false; }
    if (!valid) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const origText = submitBtn?.textContent || 'Tạo tài khoản';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Đang tạo tài khoản...'; }

    try {
      const users = await getAll('users');
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        setErr('errUsername', 'Tên đăng nhập đã tồn tại.');
        return;
      }
      if (users.some((u) => u.email.toLowerCase() === email)) {
        setErr('errEmail', 'Email này đã được đăng ký.');
        return;
      }

      await create('users', { username, fullName, password, email, role, classId, status: 'active' });
      showToast(`Đã tạo tài khoản ${username} thành công.`, 'success');
      form.reset();
    } catch (err) {
      showToast(err.message || 'Không thể đăng ký lúc này.', 'error');
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
    }
  });
}

/* Luồng quên mật khẩu 2 bước: xác minh email -> cấp OTP giả lập -> đổi mật khẩu */
function initForgotPassword() {
  const emailForm = document.getElementById('forgotEmailForm');
  const resetForm = document.getElementById('resetPasswordForm');
  if (!emailForm || !resetForm) return;

  let matchedUser = null;
  let currentOtp = '';
  const step1 = document.getElementById('step1Badge');
  const step2 = document.getElementById('step2Badge');
  const banner = document.getElementById('otpDemoBanner');

  emailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setErr('errForgotEmail', '');
    const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
    if (!isValidEmail(email)) {
      setErr('errForgotEmail', 'Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    const submitBtn = emailForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    try {
      const users = await getAll('users');
      const found = users.find((u) => u.email.toLowerCase() === email);
      if (!found) {
        setErr('errForgotEmail', 'Không tìm thấy email này (thử: teacher01@stemquest.edu.vn).');
        return;
      }
      matchedUser = found;
      currentOtp = String(Math.floor(100000 + Math.random() * 900000));
      step1.classList.remove('is-current');
      step2.classList.add('is-current');
      banner.classList.remove('is-hidden');
      banner.textContent = `Mã OTP xác thực (mô phỏng) cho ${found.email}: ${currentOtp}`;
      showToast('Đã cấp mã OTP 6 chữ số.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    ['errResetOtp', 'errNewPassword', 'errConfirmNewPassword'].forEach((id) => setErr(id, ''));
    if (!matchedUser) {
      setErr('errResetOtp', 'Vui lòng hoàn thành Bước 1 trước.');
      return;
    }

    const otp = document.getElementById('resetOtp').value.trim();
    const pass = document.getElementById('newPassword').value;
    const confirm = document.getElementById('confirmNewPassword').value;

    let valid = true;
    if (otp !== currentOtp) { setErr('errResetOtp', 'Mã OTP không chính xác.'); valid = false; }
    if (pass.length < 6) { setErr('errNewPassword', 'Mật khẩu mới tối thiểu 6 ký tự.'); valid = false; }
    if (confirm !== pass) { setErr('errConfirmNewPassword', 'Mật khẩu xác nhận không trùng khớp.'); valid = false; }
    if (!valid) return;

    const submitBtn = resetForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    try {
      await update('users', matchedUser.id, { password: pass });
      showToast(`Đã đổi mật khẩu cho tài khoản ${matchedUser.username}.`, 'success');
      emailForm.reset();
      resetForm.reset();
      banner.classList.add('is-hidden');
      matchedUser = null;
      currentOtp = '';
      step2.classList.remove('is-current');
      step1.classList.add('is-current');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

applySavedTheme();
mountDemoBar();
initRegister();
initForgotPassword();
