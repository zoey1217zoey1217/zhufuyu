const SUPABASE_URL = "https://eecpagkdehjkcuztdpyd.supabase.co";

// 使用你之前保存的 Publishable key
const SUPABASE_KEY = "sb_publishable_wz_TWapdjOvHrjp3-7FyQg_2xjUyw2K";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const dashboard = document.getElementById("dashboard");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const pendingList = document.getElementById("pendingList");
const approvedList = document.getElementById("approvedList");
const rejectedList = document.getElementById("rejectedList");

// 管理员登录
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginBtn.disabled = true;
  loginBtn.textContent = "正在登录……";
  loginError.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginError.textContent = "登录失败，请检查邮箱和密码。";
    loginBtn.disabled = false;
    loginBtn.textContent = "登录后台 ✧";
    return;
  }

  await showDashboard();
});

// 显示后台并验证管理员身份
async function showDashboard() {
  const { data: { session }, error: sessionError } =
    await db.auth.getSession();

  if (sessionError || !session) {
    loginForm.classList.remove("hidden");
    dashboard.classList.add("hidden");
    return;
  }

  // 检查当前用户是否在管理员名单中
  const { data: admin, error: adminError } = await db
    .from("wish_admins")
    .select("user_id")
    .eq("user_id", session.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await db.auth.signOut();

    loginForm.classList.remove("hidden");
    dashboard.classList.add("hidden");

    loginError.textContent = "你没有管理员权限，无法进入后台。";
    return;
  }

  loginForm.classList.add("hidden");
  dashboard.classList.remove("hidden");
  loginError.textContent = "";

  await loadWishes();
}


// 读取祝福
async function loadWishes() {
  pendingList.textContent = "正在加载……";
  approvedList.textContent = "正在加载……";
  rejectedList.textContent = "正在加载……";

  const { data, error } = await db
    .from("wishes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    pendingList.textContent = "读取失败：" + error.message;
    approvedList.textContent = "";
    rejectedList.textContent = "";
    return;
  }

  const pending = data.filter(wish => wish.status === "pending");
  const approved = data.filter(wish => wish.status === "approved");
  const rejected = data.filter(wish => wish.status === "rejected");
  renderList(pending, pendingList, true);
  renderList(approved, approvedList, false);
  renderList(rejected, rejectedList, false);
}

// 显示祝福卡片
function renderList(wishes, container, canReview) {
  container.innerHTML = "";

  if (wishes.length === 0) {
    container.textContent = "目前没有祝福。";
    return;
  }

  wishes.forEach(wish => {
    const card = document.createElement("div");
    card.className = "admin-wish";

    const name = document.createElement("p");
    name.textContent = "昵称：" + wish.nickname;

    const message = document.createElement("p");
    message.textContent = wish.message;

    const date = document.createElement("small");
    date.textContent = new Date(wish.created_at).toLocaleString();

    card.append(name, message, date);

    if (canReview) {
      const approveBtn = document.createElement("button");
      approveBtn.textContent = "通过 ✧";
      approveBtn.className = "approve-btn";
      approveBtn.addEventListener("click", () => updateWish(wish.id, "approved"));

      const rejectBtn = document.createElement("button");
      rejectBtn.textContent = "拒绝";
      rejectBtn.className = "reject-btn";
      rejectBtn.addEventListener("click", () => updateWish(wish.id, "rejected"));

      card.append(approveBtn, rejectBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "删除";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", () => deleteWish(wish.id));

    card.append(deleteBtn);
    container.appendChild(card);
  });
}

// 通过或拒绝
async function updateWish(id, status) {
  const { error } = await db
    .from("wishes")
    .update({ status })
    .eq("id", id);

  if (error) {
    alert("操作失败：" + error.message);
    return;
  }

  await loadWishes();
}

// 删除祝福
async function deleteWish(id) {
  if (!confirm("确定要删除这条祝福吗？")) return;

  const { error } = await db
    .from("wishes")
    .delete()
    .eq("id", id);

  if (error) {
    alert("删除失败：" + error.message);
    return;
  }

  await loadWishes();
}

// 退出登录
logoutBtn.addEventListener("click", async () => {
  await db.auth.signOut();
  dashboard.classList.add("hidden");
  loginForm.classList.remove("hidden");
  loginForm.reset();
});

// 如果之前已经登录，检查登录状态
db.auth.getSession().then(({ data }) => {
  if (data.session) {
    showDashboard();
  }
});
